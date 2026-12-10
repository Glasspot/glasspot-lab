-- Glasspot Lab — esquema de medición (Supabase / Postgres)
-- Solo el servidor de la web accede a estas tablas, con la clave secreta.
-- Los visitantes nunca tienen acceso directo: RLS activado y sin políticas.

create table if not exists public.eventos (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  sesion text not null,
  nombre text not null,
  producto text,
  props jsonb not null default '{}'::jsonb,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  dispositivo text,
  pais text,
  origen text not null default 'web' -- 'web' (navegador) o 'servidor'
);
create index if not exists eventos_creado_idx on public.eventos (creado);
create index if not exists eventos_nombre_idx on public.eventos (nombre, creado);
create index if not exists eventos_sesion_idx on public.eventos (sesion);

create table if not exists public.contactos (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  tipo text not null check (tipo in ('reserva', 'novedades')),
  sesion text not null,
  producto text not null,
  nombre text,
  email text,
  telefono text,
  precio integer,
  moneda text,
  variante_precio integer,
  recorrido text,
  uso_experiencia boolean,
  consentimiento_producto boolean not null default false,
  consentimiento_promociones boolean not null default false,
  version_consentimiento text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  dispositivo text,
  pais text,
  numero_reserva integer, -- preventa: orden de llegada de la reserva (07/12/2026)
  precio_lista integer,   -- precio de lanzamiento sin el descuento de preventa
  constraint contactos_tiene_contacto check (email is not null or telefono is not null)
);
-- Migración 07/12/2026 (si la tabla ya existía):
alter table public.contactos add column if not exists numero_reserva integer;
alter table public.contactos add column if not exists precio_lista integer;
-- Migración 10/12/2026: validación de tamaños ("actual" | "mas_grande")
alter table public.contactos add column if not exists tamano text;
create index if not exists contactos_creado_idx on public.contactos (creado);

alter table public.eventos enable row level security;
alter table public.contactos enable row level security;

revoke all on public.eventos, public.contactos from anon, authenticated;
grant select, insert on public.eventos to service_role;
grant select, insert, update, delete on public.contactos to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ───────────── Funciones para el panel ─────────────

-- Embudo: sesiones únicas que llegaron a cada paso, por producto.
create or replace function public.panel_embudo(desde timestamptz, campania text default null)
returns table (producto text, paso text, sesiones bigint)
language sql stable security definer set search_path = public as $$
  with ev as (
    select sesion, nombre, producto, props
    from eventos
    where creado >= desde
      and (campania is null or coalesce(utm_campaign, '(sin campaña)') = campania)
  ),
  pasos as (
    select coalesce(producto, '(todos)') as producto, sesion,
      case
        when nombre = 'page_view' and props->>'page' = 'concepto' then '1_producto'
        when nombre = 'experience_started' then '2_experiencia'
        when nombre = 'photo_submitted' then '3_foto'
        when nombre = 'image_generation_completed' then '4_resultado'
        when nombre = 'price_viewed' then
          case when props->>'path' = 'directo' then 'd2_precio' else '5_precio' end
        when nombre in ('reserve_clicked', 'reservation_form_opened') then
          case when props->>'path' = 'directo' then 'd3_quiere_reservar' else '6_quiere_reservar' end
        when nombre = 'reservation_submitted' then
          case when props->>'path' = 'directo' then 'd4_reserva' else '7_reserva' end
        when nombre = 'price_direct_clicked' then 'd1_click_precio'
        when nombre = 'contact_submitted' then '8_novedades'
      end as paso
    from ev
  )
  select producto, paso, count(distinct sesion) from pasos where paso is not null group by 1, 2
  union all
  select '(todos)', '0_visita', count(distinct sesion) from ev where nombre = 'page_view'
$$;

-- Resultados por campaña / anuncio.
create or replace function public.panel_campanias(desde timestamptz)
returns table (campania text, anuncio text, visitas bigint, resultados bigint, reservas bigint)
language sql stable security definer set search_path = public as $$
  select coalesce(utm_campaign, '(sin campaña)'), coalesce(utm_content, '—'),
    count(distinct sesion) filter (where nombre = 'page_view'),
    count(distinct sesion) filter (where nombre = 'image_generation_completed'),
    count(distinct sesion) filter (where nombre = 'reservation_submitted')
  from eventos where creado >= desde
  group by 1, 2 order by 3 desc
$$;

-- Actividad diaria.
create or replace function public.panel_diario(desde timestamptz)
returns table (dia date, visitas bigint, resultados bigint, reservas bigint)
language sql stable security definer set search_path = public as $$
  select (creado at time zone 'America/Argentina/Buenos_Aires')::date,
    count(distinct sesion) filter (where nombre = 'page_view'),
    count(distinct sesion) filter (where nombre = 'image_generation_completed'),
    count(distinct sesion) filter (where nombre = 'reservation_submitted')
  from eventos where creado >= desde
  group by 1 order by 1 desc
$$;

-- Uso de la IA (registrado por el servidor).
create or replace function public.panel_ia(desde timestamptz)
returns table (producto text, escenario text, ok bigint, fallidas bigint, intentos bigint, segundos_prom numeric)
language sql stable security definer set search_path = public as $$
  select producto, coalesce(props->>'escenario', 'principal'),
    count(*) filter (where nombre = 'ia_ok'),
    count(*) filter (where nombre = 'ia_error'),
    coalesce(sum((props->>'intentos')::int), 0),
    round(avg((props->>'duracion_ms')::numeric) filter (where nombre = 'ia_ok') / 1000, 1)
  from eventos where creado >= desde and nombre in ('ia_ok', 'ia_error')
  group by 1, 2 order by 1, 2
$$;

-- Respuestas de percepción y otros indicadores.
create or replace function public.panel_respuestas(desde timestamptz)
returns table (producto text, pregunta text, respuesta text, sesiones bigint)
language sql stable security definer set search_path = public as $$
  select producto, nombre,
    coalesce(props->>'answer', props->>'method', props->>'section', props->>'hours', props->>'question', props->>'usage', props->>'source', props->>'channel', '—'),
    count(distinct sesion)
  from eventos
  where creado >= desde and nombre in (
    'perception_question_answered', 'usage_in_my_space_requested', 'photo_captured',
    'reserve_declined', 'model3d_viewed', 'result_shared', 'section_viewed', 'sitting_hours_set',
    'micro_pause_started', 'micro_pause_completed', 'faq_opened', 'evidence_source_clicked', 'ar_opened')
  group by 1, 2, 3 order by 1, 2, 4 desc
$$;

revoke all on function public.panel_embudo(timestamptz, text) from public, anon, authenticated;
revoke all on function public.panel_campanias(timestamptz) from public, anon, authenticated;
revoke all on function public.panel_diario(timestamptz) from public, anon, authenticated;
revoke all on function public.panel_ia(timestamptz) from public, anon, authenticated;
revoke all on function public.panel_respuestas(timestamptz) from public, anon, authenticated;
grant execute on function public.panel_embudo(timestamptz, text) to service_role;
grant execute on function public.panel_campanias(timestamptz) to service_role;
grant execute on function public.panel_diario(timestamptz) to service_role;
grant execute on function public.panel_ia(timestamptz) to service_role;
grant execute on function public.panel_respuestas(timestamptz) to service_role;

notify pgrst, 'reload schema';

-- ───────────── Recomendaciones (08/12/2026) ─────────────
-- Quién trajo a quién: visitas, resultados y reservas que llegaron por un link corto
-- (/c/<código> desde el resultado de la IA, /i/<código> desde la reserva confirmada).
-- El autor sale del evento result_shared con props.ref = código; si reservó, se muestra su nombre/email.
create or replace function public.panel_referidos(desde timestamptz)
returns table (codigo text, via text, autor text, visitas bigint, resultados bigint, reservas bigint)
language sql stable security definer set search_path = public as $$
  with llegadas as (
    select utm_term as codigo, utm_campaign as via,
      count(distinct sesion) filter (where nombre = 'page_view') as visitas,
      count(distinct sesion) filter (where nombre = 'image_generation_completed') as resultados,
      count(distinct sesion) filter (where nombre = 'reservation_submitted') as reservas
    from eventos
    where creado >= desde and utm_source = 'compartido' and utm_term is not null
    group by 1, 2
  ), autores as (
    select distinct on (props->>'ref') props->>'ref' as codigo, sesion
    from eventos where nombre = 'result_shared' and props ? 'ref'
    order by props->>'ref', creado
  )
  select l.codigo, l.via,
    coalesce(
      (select coalesce(c.nombre, c.email, c.telefono) from contactos c
        where c.sesion = a.sesion and c.tipo = 'reserva' order by c.creado limit 1),
      case when a.sesion is null then 'Desconocido' else 'Visitante (sin reserva)' end),
    l.visitas, l.resultados, l.reservas
  from llegadas l left join autores a on a.codigo = l.codigo
  order by l.visitas desc, l.reservas desc
$$;
revoke all on function public.panel_referidos(timestamptz) from public, anon, authenticated;
grant execute on function public.panel_referidos(timestamptz) to service_role;
