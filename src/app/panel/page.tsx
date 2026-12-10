import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/content/products";
import { dbConfigurada, dbRpc, dbSelect } from "@/lib/server/db";
import { panelConfigurado, sesionValida } from "@/lib/server/panelAuth";
import { Embudo } from "@/components/panel/Embudo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel · Glasspot Lab", robots: { index: false, follow: false } };

const RANGOS = { "1": "Hoy", "7": "7 días", "30": "30 días", todo: "Todo" } as const;
type Rango = keyof typeof RANGOS;

const PASOS: { id: string; nombre: string }[] = [
  { id: "1_producto", nombre: "Vio el producto" },
  { id: "2_experiencia", nombre: "Empezó la experiencia IA" },
  { id: "3_foto", nombre: "Envió su foto" },
  { id: "4_resultado", nombre: "Vio su resultado" },
  { id: "5_precio", nombre: "Vio el precio" },
  { id: "6_quiere_reservar", nombre: "Tocó «Reservar»" },
  { id: "7_reserva", nombre: "Reservó" },
];

const PASOS_DIRECTO: { id: string; nombre: string }[] = [
  { id: "1_producto", nombre: "Vio el producto" },
  { id: "d2_precio", nombre: "Vio el precio" },
  { id: "d3_quiere_reservar", nombre: "Tocó «Reservar»" },
  { id: "d4_reserva", nombre: "Reservó" },
];

type FilaEmbudo = { producto: string; paso: string; sesiones: number };
type Referido = { codigo: string; via: string; autor: string; visitas: number; resultados: number; reservas: number };
type Campania = { campania: string; anuncio: string; visitas: number; resultados: number; reservas: number };
type Diario = { dia: string; visitas: number; resultados: number; reservas: number };
type Ia = { producto: string; escenario: string; ok: number; fallidas: number; intentos: number; segundos_prom: number | null };
type Respuesta = { producto: string; pregunta: string; respuesta: string; sesiones: number };
type Contacto = {
  creado: string; tipo: string; producto: string; nombre: string | null; email: string | null; telefono: string | null;
  precio: number | null; recorrido: string | null; utm_campaign: string | null; dispositivo: string | null;
};

const nombreProducto = (slug: string) => products.find((p) => p.slug === slug)?.nombre ?? slug;
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "—");
const fecha = (iso: string) =>
  new Date(iso).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const ETIQUETAS: Record<string, string> = {
  perception_question_answered: "¿Le sorprendió?",
  usage_in_my_space_requested: "Usos pedidos en su espacio",
  photo_captured: "Origen de la foto",
  reserve_declined: "«Ahora no» en el precio",
  model3d_viewed: "Interactuó con el 3D",
  result_shared: "Compartió su imagen",
  section_viewed: "Llegó a la sección",
  sitting_hours_set: "Horas sentado por día",
  micro_pause_started: "Empezó la micropausa",
  micro_pause_completed: "Completó la micropausa",
  faq_opened: "Abrió la pregunta n.º",
  evidence_source_clicked: "Abrió la fuente",
  ar_opened: "Abrió la realidad aumentada",
  share: "Lo mandó (menú compartir)",
  descarga: "Descargó la imagen",
  link_copiado: "Copió el link",
  solo_link: "Mandó solo el link",
  cancelado: "Abrió compartir y canceló",
  nueva: "Primera vez que ve algo así",
  conocida: "Ya había visto algo parecido",
  camara: "Cámara",
  galeria: "Galería",
};

function desdeIso(r: Rango): string {
  if (r === "todo") return "2020-01-01T00:00:00Z";
  if (r === "1") {
    const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
    return `${hoy}T00:00:00-03:00`;
  }
  return new Date(Date.now() - Number(r) * 86_400_000).toISOString();
}

export default async function PanelPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  if (!(await sesionValida())) return <Login error={sp.error} configurado={panelConfigurado()} />;
  if (!dbConfigurada()) return <Aviso texto="Falta configurar la base de datos (SUPABASE_URL y SUPABASE_SECRET_KEY en Vercel)." />;

  const rango: Rango = sp.rango && sp.rango in RANGOS ? (sp.rango as Rango) : "7";
  const desde = desdeIso(rango);

  // Recomendaciones: aparte, para que el panel no falle si la función todavía no existe en la base.
  const referidos = await dbRpc<Referido>("panel_referidos", { desde }).catch(() => [] as Referido[]);
  // Validación de tamaños: respuestas de la pregunta opcional del formulario de reserva
  const tamanos = await dbSelect<{ tamano: string | null }>(
    "contactos",
    `select=tamano&tipo=eq.reserva&creado=gte.${encodeURIComponent(desde)}`,
  ).catch(() => [] as { tamano: string | null }[]);
  const cuenta = (v: string | null) => tamanos.filter((t) => t.tamano === v).length;
  // Encuesta opcional después de reservar: intención de compra y objeción principal
  const encuesta = await dbSelect<{ nombre: string; props: Record<string, string> }>(
    "eventos",
    `select=nombre,props&nombre=in.(post_reserve_intent,post_reserve_objection)&creado=gte.${encodeURIComponent(desde)}`,
  ).catch(() => [] as { nombre: string; props: Record<string, string> }[]);
  const encuestaCuenta = (evento: string, v: string) =>
    encuesta.filter((e) => e.nombre === evento && e.props?.answer === v).length;

  let datos;
  try {
    const [embudo, campanias, diario, ia, respuestas, contactos] = await Promise.all([
      dbRpc<FilaEmbudo>("panel_embudo", { desde }),
      dbRpc<Campania>("panel_campanias", { desde }),
      dbRpc<Diario>("panel_diario", { desde }),
      dbRpc<Ia>("panel_ia", { desde }),
      dbRpc<Respuesta>("panel_respuestas", { desde }),
      dbSelect<Contacto>(
        "contactos",
        `select=creado,tipo,producto,nombre,email,telefono,precio,recorrido,utm_campaign,dispositivo&creado=gte.${encodeURIComponent(desde)}&order=creado.desc&limit=300`,
      ),
    ]);
    datos = { embudo, campanias, diario, ia, respuestas, contactos };
  } catch (e) {
    console.error("[panel]", e);
    return <Aviso texto="No pudimos leer la base de datos. Probá recargar en un momento." />;
  }
  const { embudo, campanias, diario, ia, respuestas, contactos } = datos;

  const valor = (producto: string, paso: string) =>
    Number(embudo.find((e) => e.producto === producto && e.paso === paso)?.sesiones ?? 0);
  const visitas = valor("(todos)", "0_visita");
  const resultados = ia.reduce((s, r) => s + Number(r.ok), 0);
  const imagenes = ia.reduce((s, r) => s + Number(r.intentos), 0);
  const reservas = contactos.filter((c) => c.tipo === "reserva").length;
  const novedades = contactos.filter((c) => c.tipo === "novedades").length;
  const costoUnit = Number(process.env.COSTO_IMAGEN_USD || 0);
  const productosConDatos = products.filter((p) => p.activo && [...PASOS, ...PASOS_DIRECTO].some((s) => valor(p.slug, s.id) > 0));

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-light tracking-tight">Panel de medición</h1>
        <form action="/api/panel/salir" method="post">
          <button className="text-sm text-gris-3 underline underline-offset-4">Cerrar sesión</button>
        </form>
      </div>

      <nav className="mt-4 flex flex-wrap gap-2" aria-label="Período">
        {(Object.keys(RANGOS) as Rango[]).map((r) => (
          <Link
            key={r}
            href={`/panel?rango=${r}`}
            className={`rounded-full border px-3 py-1 text-sm ${r === rango ? "border-tinta bg-tinta text-papel" : "border-gris-2 text-gris-4"}`}
          >
            {RANGOS[r]}
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Kpi titulo="Visitantes" valor={visitas} />
        <Kpi titulo="Resultados con IA" valor={resultados} nota={`${pct(resultados, visitas)} de las visitas`} />
        <Kpi titulo="Reservas" valor={reservas} nota={`${pct(reservas, visitas)} de las visitas`} destacado />
        <Kpi
          titulo="Imágenes generadas"
          valor={imagenes}
          nota={costoUnit ? `≈ US$ ${(imagenes * costoUnit).toFixed(2)}${reservas ? ` · US$ ${((imagenes * costoUnit) / reservas).toFixed(2)} por reserva` : ""}` : "incluye reintentos"}
        />
      </div>

      <Seccion titulo="Embudo por producto" nota="Personas únicas que llegaron a cada paso. El % es respecto del paso anterior.">
        {productosConDatos.length === 0 && <Vacio />}
        <div className="grid gap-6">
          {productosConDatos.map((p) => {
            const vistos = valor(p.slug, "1_producto");
            const resIa = valor(p.slug, "7_reserva");
            const resDir = valor(p.slug, "d4_reserva");
            return (
              <div key={p.slug} className="rounded-2xl border border-gris-1 bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-medium">{p.nombre}</h3>
                  <p className="text-xs text-gris-3">
                    {vistos} vieron el producto · {resIa + resDir} reservas · {valor(p.slug, "8_novedades")} a novedades
                  </p>
                </div>
                <div className="mt-5 grid gap-8 md:grid-cols-2">
                  <Embudo
                    nombre="Con la experiencia IA"
                    pasos={PASOS.map((s) => ({ nombre: s.nombre, valor: valor(p.slug, s.id) }))}
                  />
                  <Embudo
                    nombre="Directo al precio"
                    pasos={PASOS_DIRECTO.map((s) => ({ nombre: s.nombre, valor: valor(p.slug, s.id) }))}
                    nota="Personas que tocaron «Ver precio» sin probar la IA (o entraron directo a la página de precio)."
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Seccion>

      <Seccion titulo="Campañas y anuncios" nota="Según los parámetros utm del link de cada anuncio.">
        <Tabla
          columnas={["Campaña", "Anuncio", "Visitantes", "Resultados IA", "Reservas", "Conversión"]}
          filas={campanias.map((c) => [c.campania, c.anuncio, c.visitas, c.resultados, c.reservas, pct(Number(c.reservas), Number(c.visitas))])}
        />
      </Seccion>

      <Seccion
        titulo="Recomendaciones"
        nota="Personas que llegaron por un link compartido: desde el resultado de la IA (compartir) o desde la reserva confirmada (invitar)."
      >
        <Tabla
          columnas={["Compartió", "Desde", "Código", "Visitantes", "Resultados IA", "Reservas"]}
          filas={referidos.map((r) => [r.autor, r.via === "invitar" ? "Reserva confirmada" : "Resultado de la IA", r.codigo, r.visitas, r.resultados, r.reservas])}
        />
      </Seccion>

      <Seccion titulo={`Contactos (${reservas} reservas · ${novedades} novedades)`}>
        <a href="/api/panel/contactos" className="inline-block mb-3 text-sm underline underline-offset-4">
          Descargar todos en Excel (CSV)
        </a>
        <Tabla
          columnas={["Fecha", "Tipo", "Producto", "Nombre", "Email", "Teléfono", "Precio", "Recorrido", "Campaña", "Dispositivo"]}
          filas={contactos.map((c) => [
            fecha(c.creado), c.tipo, nombreProducto(c.producto), c.nombre ?? "", c.email ?? "", c.telefono ?? "",
            c.precio ? `$ ${c.precio.toLocaleString("es-AR")}` : "", c.recorrido ?? "", c.utm_campaign ?? "", c.dispositivo ?? "",
          ])}
        />
      </Seccion>

      <Seccion
        titulo="Después de reservar"
        nota="Encuesta opcional en la confirmación. Reservas calificadas = 'Sí' + 'Probablemente'."
      >
        <Tabla
          columnas={["Si estuviera disponible hoy, ¿lo comprarías?", "Respuestas"]}
          filas={[
            ["Sí", encuestaCuenta("post_reserve_intent", "si")],
            ["Probablemente", encuestaCuenta("post_reserve_intent", "probablemente")],
            ["Depende", encuestaCuenta("post_reserve_intent", "depende")],
            ["Solo curiosidad", encuestaCuenta("post_reserve_intent", "curiosidad")],
          ]}
        />
        <div className="mt-6">
          <Tabla
            columnas={["¿Qué es lo que más te frena?", "Respuestas"]}
            filas={[
              ["Nada, me convence", encuestaCuenta("post_reserve_objection", "nada")],
              ["La seguridad", encuestaCuenta("post_reserve_objection", "seguridad")],
              ["El precio", encuestaCuenta("post_reserve_objection", "precio")],
              ["Si entra en mi ventana", encuestaCuenta("post_reserve_objection", "compatibilidad")],
              ["Si lo voy a usar", encuestaCuenta("post_reserve_objection", "utilidad")],
              ["La entrega", encuestaCuenta("post_reserve_objection", "entrega")],
            ]}
          />
        </div>
      </Seccion>

      <Seccion titulo="Tamaño preferido" nota="Pregunta opcional del formulario de reserva: ¿lo necesitarías más grande?">
        <Tabla
          columnas={["Respuesta", "Reservas"]}
          filas={[
            ["Así me sirve", cuenta("actual")],
            ["Más grande (15\" o mouse)", cuenta("mas_grande")],
            ["Sin responder", cuenta(null)],
          ]}
        />
      </Seccion>

      <Seccion titulo="Respuestas e interacción">
        <Tabla
          columnas={["Producto", "Indicador", "Respuesta", "Personas"]}
          filas={respuestas.map((r) => [nombreProducto(r.producto), ETIQUETAS[r.pregunta] ?? r.pregunta, ETIQUETAS[r.respuesta] ?? r.respuesta, r.sesiones])}
        />
      </Seccion>

      <Seccion titulo="Uso de la IA" nota="Cada resultado puede usar más de una imagen si el control de calidad pide reintentar.">
        <Tabla
          columnas={["Producto", "Uso", "Resultados", "Fallidas", "Imágenes generadas", "Demora promedio"]}
          filas={ia.map((r) => [nombreProducto(r.producto), r.escenario, r.ok, r.fallidas, r.intentos, r.segundos_prom ? `${r.segundos_prom} s` : "—"])}
        />
      </Seccion>

      <Seccion titulo="Día por día">
        <Tabla columnas={["Día", "Visitantes", "Resultados IA", "Reservas"]} filas={diario.map((d) => [d.dia, d.visitas, d.resultados, d.reservas])} />
      </Seccion>
    </div>
  );
}

function Kpi({ titulo, valor, nota, destacado }: { titulo: string; valor: number; nota?: string; destacado?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${destacado ? "border-tinta bg-tinta text-papel" : "border-gris-1 bg-white"}`}>
      <p className={`text-xs uppercase tracking-[0.14em] ${destacado ? "text-papel/70" : "text-gris-3"}`}>{titulo}</p>
      <p className="mt-1 text-3xl font-light tabular-nums">{valor}</p>
      {nota && <p className={`mt-1 text-xs ${destacado ? "text-papel/70" : "text-gris-3"}`}>{nota}</p>}
    </div>
  );
}

function Seccion({ titulo, nota, children }: { titulo: string; nota?: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-lg font-medium">{titulo}</h2>
      {nota && <p className="mt-1 text-xs text-gris-3">{nota}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Vacio() {
  return <p className="text-sm text-gris-3">Todavía no hay datos en este período.</p>;
}

function Tabla({ columnas, filas }: { columnas: string[]; filas: (string | number)[][] }) {
  if (!filas.length) return <Vacio />;
  return (
    <div className="overflow-x-auto rounded-2xl border border-gris-1 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gris-1 text-left text-xs uppercase tracking-[0.1em] text-gris-3">
            {columnas.map((c) => (
              <th key={c} className="px-3 py-2 font-normal whitespace-nowrap">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={i} className="border-b border-gris-1 last:border-0">
              {f.map((v, j) => (
                <td key={j} className="px-3 py-2 whitespace-nowrap tabular-nums">{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Aviso({ texto }: { texto: string }) {
  return <p className="mx-auto max-w-md px-5 py-20 text-center text-sm text-gris-4">{texto}</p>;
}

function Login({ error, configurado }: { error?: string; configurado: boolean }) {
  if (!configurado) return <Aviso texto="El panel todavía no tiene contraseña configurada (PANEL_CLAVE en Vercel)." />;
  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      <h1 className="text-2xl font-light tracking-tight">Panel</h1>
      <form action="/api/panel/login" method="post" className="mt-6 flex flex-col gap-3">
        <label htmlFor="clave" className="text-sm font-medium">Contraseña</label>
        <input
          id="clave"
          name="clave"
          type="password"
          autoComplete="current-password"
          required
          className="w-full min-h-12 rounded-xl border border-gris-2 bg-white px-4 text-[16px] focus:border-tinta outline-none"
        />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error === "espera" ? "Demasiados intentos. Esperá unos minutos." : "Contraseña incorrecta."}
          </p>
        )}
        <button className="min-h-12 rounded-full bg-tinta text-papel text-[15px] font-medium">Entrar</button>
      </form>
    </div>
  );
}
