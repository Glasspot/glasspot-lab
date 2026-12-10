import { getProduct, type Product } from "@/content/products";
import { PageViewTracker } from "@/components/PageViewTracker";
import { Seccion } from "./Seccion";
import { HeroVivo } from "./HeroVivo";
import { BotonIr } from "./BotonIr";
import { HorasSentado } from "./HorasSentado";
import { ProbarEnTuVentana } from "./ProbarEnTuVentana";
import { PrototipoReal } from "./PrototipoReal";
import { VideoReal } from "./VideoReal";
import { ReservaInline } from "./ReservaInline";
import { CtaFija } from "./CtaFija";
import { TituloReserva } from "./TituloReserva";
import { Comparativa } from "./Comparativa";
import { Ver3D } from "./Ver3D";
import { TextoReserva } from "./TextoReserva";
import { Preguntas, type Pregunta } from "./Preguntas";
import { Fuente } from "./Fuente";

/**
 * Página única — lenguaje "cuaderno de proyecto": papel, cuadrícula y bocetos.
 * Una idea por pantalla. Las fotos y videos reales quedan detrás de un link.
 */

function Etiqueta({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">{children}</p>;
}

function Titulo({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-3 text-[28px] leading-[1.12] sm:text-[44px] font-light tracking-tight">{children}</h2>;
}

function Pasos({ items }: { items: { src: string; alt: string; t: string; d: string }[] }) {
  // Celular: tarjetas grandes deslizables. Compu: tres columnas. Numeradas para leerse como una secuencia.
  return (
    <ol className="carrusel -mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
      {items.map(({ src, alt, t, d }, n) => (
        <li key={t} className="w-[80%] shrink-0 snap-center sm:w-auto">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl border border-gris-1 object-cover" />
            <span className="absolute left-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-tinta text-[13px] font-medium text-papel">
              {n + 1}
            </span>
          </div>
          <p className="mt-3 text-lg font-normal leading-snug">{t}</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-gris-4">{d}</p>
        </li>
      ))}
    </ol>
  );
}

const PREGUNTAS: Pregunta[] = [
  {
    p: "¿Cómo es el escritorio?",
    r: "Una tapa de guatambú multilaminado de 18 mm, de 40 × 30 cm, que se fija al vidrio con ventosas dobles de vacío y se pliega sin desinstalarla. No se perfora nada.",
  },
  {
    p: "¿Reemplaza a mi escritorio?",
    r: "No. Es un complemento: tu escritorio de siempre sigue siendo parte del día. Glasspot te da otro lugar para hacer algunas tareas de pie y cambiar de postura.",
  },
  {
    p: "¿En qué ventanas se puede usar?",
    r: "En un vidrio liso, limpio y sin polvo ni grasa, donde apoyen completos el escritorio y sus ventosas (unos 40 cm de ancho). También en azulejo, porcelanato, mármol o metal liso. Antes del lanzamiento vamos a publicar qué tipos de vidrio recomendamos. Si querés comprobarlo, probalo con la foto de tu ventana o con la realidad aumentada.",
  },
  {
    p: "¿Me entra la notebook? ¿Y el mouse?",
    r: "El modelo actual está pensado para una notebook. Estamos desarrollando tamaños más grandes, para pantallas de 15\" o para sumar el mouse. Si lo necesitás más grande, contanos cuando reserves.",
  },
  {
    p: "¿Cuánto peso aguanta?",
    r: "Mucho más de lo que necesitás. En nuestros ensayos propios lo mantuvimos cargado con 20 kg durante períodos prolongados, con sol directo y cambios de temperatura, sin problemas. Y en la prueba de carga máxima superó los 40 kg sin soltarse. Para comparar: una notebook pesa entre 1,5 y 2,5 kg. Igual, como somos ingenieros, no nos alcanza con nuestras pruebas: lo vamos a certificar en un laboratorio externo (estamos evaluando la UNC y el INTI) para publicar un valor respaldado antes del lanzamiento. Está pensado para tu notebook y para apoyar las manos, no para sentarse ni subirse.",
  },
  {
    p: "¿Se puede caer?",
    r: "Se fija con ventosas dobles de vacío. Desde 2025 venimos evaluando ventosas, materiales y el efecto del sol y la temperatura, porque sabemos que vas a apoyar tu computadora encima. Junto con el producto van a ir instrucciones claras de instalación y revisión.",
  },
  {
    p: "¿A qué altura lo pongo?",
    r: "Donde te quede cómodo. Para trabajar de pie, una referencia común es que el teclado quede más o menos a la altura de los codos. No hay una postura perfecta: la idea es poder alternar.",
  },
  {
    p: "¿Qué significa reservar mi precio?",
    r: "Es gratis y sin compromiso: no pagás nada ni te comprometés a comprar. Los primeros 50 que reserven tienen un 20% menos: $118.800 en lugar de $148.500. Si lo lanzamos, te avisamos y tenés 15 días para comprarlo a ese precio. Una reserva por persona. Todavía no hay fecha de lanzamiento.",
  },
  {
    p: "¿Hacen envíos?",
    r: "Sí, a todo el país.",
  },
  {
    p: "¿Tiene garantía?",
    r: "Sí: un año de garantía. Y si no te convence, tenés 30 días para devolverlo sin cargo.",
  },
  {
    p: "¿Por qué todavía no se puede comprar?",
    r: "Porque estamos en etapa Lab: antes de fabricar queremos saber si de verdad le sirve a la gente, terminar los ensayos de seguridad y ajustar el diseño con lo que nos cuentes.",
  },
  {
    p: "¿Qué dice la evidencia?",
    r: (
      <ul className="space-y-2">
        <li>
          +91% de riesgo de diabetes tipo 2 en quienes más tiempo pasan sentados, independientemente de la actividad
          física, y +24% de mortalidad por cualquier causa (revisión de 47 estudios).{" "}
          <Fuente id="biswas" href="https://pubmed.ncbi.nlm.nih.gov/25599350/">
            Annals of Internal Medicine, 2015
          </Fuente>
        </li>
        <li>
          +59% de riesgo de muerte prematura en quienes se sientan más de 8 horas por día y son poco activos, frente a
          quienes se sientan menos de 4 y son muy activos (más de un millón de personas). Una hora diaria de actividad
          moderada eliminó ese aumento.{" "}
          <Fuente id="ekelund" href="https://doi.org/10.1016/S0140-6736(16)30370-1">
            The Lancet, 2016
          </Fuente>
        </li>
        <li>
          +34% de riesgo de mortalidad sentándose 10 horas por día, después de ajustar por actividad física.{" "}
          <Fuente id="chau" href="https://doi.org/10.1371/journal.pone.0080000">
            PLOS ONE, 2013
          </Fuente>
        </li>
        <li>
          Sentarse una o dos horas seguidas se asoció con más mortalidad que acumular el mismo tiempo en tramos cortos;
          quienes cortaban la mayoría de sus tramos antes de los 30 minutos tuvieron el menor riesgo.{" "}
          <Fuente id="diaz" href="https://pubmed.ncbi.nlm.nih.gov/28892811/">
            Annals of Internal Medicine, 2017
          </Fuente>
        </li>
        <li>
          3/4: en la oficina pasamos sentados cerca de tres cuartos de la jornada laboral.{" "}
          <Fuente id="nihr" href="https://evidence.nihr.ac.uk/alert/intervention-helped-office-workers-to-spend-less-time-sitting/">
            NIHR, 2022
          </Fuente>
        </li>
        <li>
          31%: unos 1.800 millones de adultos no alcanzaron en 2022 la actividad física recomendada (no es lo mismo que
          pasar horas sentado).{" "}
          <Fuente id="oms" href="https://www.who.int/news/item/26-06-2024-nearly-1.8-billion-adults-at-risk-of-disease-from-not-doing-enough-physical-activity">
            OMS, 2024
          </Fuente>
        </li>
        <li>
          63,7 min: ensayo de 12 meses con 756 oficinistas que combinaron un programa de pausas con un escritorio
          regulable. No es un resultado de Glasspot.{" "}
          <Fuente id="bmj" href="https://doi.org/10.1136/bmj-2021-069288">
            BMJ 2022
          </Fuente>
        </li>
        <li>
          ≤ 10 min: revisión de 22 estudios (2.335 personas); efecto pequeño en energía y fatiga, sin mejora general
          del rendimiento.{" "}
          <Fuente id="plos" href="https://doi.org/10.1371/journal.pone.0272460">
            PLOS ONE 2022
          </Fuente>
        </li>
        <li>Son estudios de población: muestran riesgos asociados, no causa directa ni un diagnóstico individual.</li>
        <li>Glasspot es una herramienta, no un tratamiento. No reemplaza el ejercicio ni la consulta con un profesional.</li>
      </ul>
    ),
  },
];

export function PaginaUnica() {
  const product = getProduct("escritorio") as Product;

  return (
    <div className="pb-24 sm:pb-10">
      <PageViewTracker page="concepto" product="escritorio" />

      {/* 01 · INICIO */}
      <Seccion id="inicio" etiqueta="Inicio" className="mx-auto max-w-5xl px-5 pt-4 sm:pt-12">
        <div className="grid items-center gap-8 sm:grid-cols-[1.1fr_1fr] sm:gap-14">
          <div className="aparecer">
            <Etiqueta>Glasspot · Escritorio de ventana</Etiqueta>
            <h1 className="mt-4 text-[36px] leading-[1.05] sm:text-[54px] font-light tracking-tight">
              <span className="block">¿Muchas horas sentado?</span>
              <span className="block text-gris-4">Tu ventana puede ser el escritorio que tu cuerpo te venía pidiendo.</span>
            </h1>
            <p className="mt-5 max-w-md text-[17px] sm:text-lg leading-relaxed text-gris-4">
              <strong className="font-semibold text-tinta">glasspot</strong> se fija al vidrio para que trabajes un rato
              de pie y le des un respiro a tu espalda. Sin perforar. Y cuando no lo usás, lo
              plegás, cerrás la cortina y no ocupa lugar.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <BotonIr a="reserva" evento="price_direct_clicked">
                <TextoReserva />
              </BotonIr>
              <BotonIr a="producto" variante="secundario">
                Ver cómo funciona
              </BotonIr>
            </div>
            <p className="mt-2 text-[13px] text-gris-3">Sin pagar ahora. Sin compromiso de compra.</p>
            <div className="mt-5">
              <BotonIr a="probar" variante="texto">
                O mirá cómo queda en tu ventana, con IA →
              </BotonIr>
            </div>
          </div>
          <HeroVivo />
        </div>
      </Seccion>

      {/* 02 · EL PRODUCTO, EN LA VIDA REAL (demostración temprana + seguridad) */}
      <Seccion id="producto" etiqueta="El escritorio de ventana" className="mx-auto max-w-3xl px-5 pt-24 sm:pt-32">
        <Etiqueta>El escritorio de ventana</Etiqueta>
        <Titulo>
          Aparece cuando lo necesitás.
          <br />
          Desaparece cuando no.
        </Titulo>
        <p className="mt-4 text-[17px] leading-relaxed text-gris-4">
          Vive fijo en el vidrio de tu ventana. Lo abrís, apoyás la notebook y trabajás de pie. Cuando terminás, lo
          plegás contra el vidrio y bajás la cortina como siempre.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 text-sm">
          {["Sin perforar", "Sin ocupar lugar", "Sin desmontarlo"].map((x) => (
            <li key={x} className="rounded-full border border-gris-2 px-3 py-1.5">
              {x}
            </li>
          ))}
        </ul>
        {/* Los dos videos reales, lado a lado: la prueba de que existe y cómo se pliega */}
        <figure className="mt-8 sm:mx-auto sm:max-w-xl">
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: "ventana", t: "Así se usa" },
              { id: "plegado", t: "Así se pliega" },
            ].map(({ id, t }) => (
              <div key={id}>
                <VideoReal
                  id={id}
                  src={`/productos/escritorio/real/video-${id}.mp4`}
                  poster={`/productos/escritorio/real/video-${id}.jpg`}
                  alt={`Video real del prototipo: ${t.toLowerCase()}`}
                  className="aspect-[9/16]"
                />
                <p className="mt-2 text-[13px] text-gris-4">{t}</p>
              </div>
            ))}
          </div>
          <figcaption className="mt-3 flex items-center justify-between border-t border-gris-1 pt-3 text-sm text-gris-3">
            <span>Prototipo real, en uso.</span>
            <PrototipoReal />
          </figcaption>
        </figure>
        {/* Seguridad y compatibilidad, con datos reales (ver "¿Cuánto peso aguanta?" en preguntas) */}
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Más de 40 kg", "en nuestra prueba de carga máxima. Una notebook pesa unos 2 kg."],
            ["Para tu notebook", "Tamaños más grandes, en desarrollo."],
            ["Vidrio liso", "Sin perforar. Se fija con ventosas de vacío."],
            ["1 año de garantía", "Y 30 días para devolverlo sin cargo."],
          ].map(([t, d]) => (
            <li key={t} className="rounded-2xl border border-gris-1 bg-white p-4">
              <p className="text-[15px] font-medium text-tinta">{t}</p>
              <p className="mt-1 text-[13px] leading-snug text-gris-4">{d}</p>
            </li>
          ))}
        </ul>
        <a href="#preguntas" className="mt-4 inline-block text-sm text-gris-4 underline underline-offset-4">
          Más sobre seguridad y compatibilidad →
        </a>
      </Seccion>

      {/* 02 · TUS HORAS SENTADO — sigue a la pregunta del título */}
      <Seccion id="horas" etiqueta="Tus horas sentado" className="mx-auto max-w-5xl px-5 pt-24 sm:pt-32">
        <HorasSentado />
        {/* Datos con tono "mirá esto, algo podemos hacer": contexto, impacto y salida. Todo con fuente. */}
        <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-gris-3">Tres datos que quizás no sabías</p>
        <div className="mt-4 grid gap-6 sm:grid-cols-3 sm:gap-8">
          {[
            {
              n: "3/4",
              t: "de la jornada laboral la pasamos sentados, y casi nunca lo notamos.",
              f: "NIHR, 2022",
              id: "nihr",
              href: "https://evidence.nihr.ac.uk/alert/intervention-helped-office-workers-to-spend-less-time-sitting/",
            },
            {
              n: "+91%",
              t: "de riesgo de diabetes tipo 2 en quienes más tiempo pasan sentados. Y un 24% más de riesgo de muerte prematura.",
              f: "Annals of Internal Medicine, 2015 · 47 estudios",
              id: "biswas",
              href: "https://pubmed.ncbi.nlm.nih.gov/25599350/",
            },
            {
              n: "30 min",
              t: "Cortar la sentada antes de la media hora se asoció con el menor riesgo. Ahí está la clave.",
              f: "Annals of Internal Medicine, 2017",
              id: "diaz",
              href: "https://pubmed.ncbi.nlm.nih.gov/28892811/",
            },
          ].map(({ n, t, f, id, href }) => (
            <div key={n} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-tinta pt-4 sm:block">
              <p className="text-[34px] sm:text-5xl font-light tracking-tight leading-none">{n}</p>
              <div>
                <p className="text-[15px] leading-snug text-tinta sm:mt-3">{t}</p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.14em] text-gris-3">
                  <Fuente id={id} href={href}>
                    {f}
                  </Fuente>
                </p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 text-xs text-gris-3">
          Estudios de población: muestran riesgos asociados, no un diagnóstico individual.
        </p>
        <p className="mt-10 max-w-2xl text-xl sm:text-2xl font-light leading-snug">
          No hace falta dejar de trabajar.
          <br />
          Hace falta dejar de estar sentado tanto tiempo seguido.
        </p>
        {/* Empatía: las soluciones improvisadas, dibujadas sobre la misma cuadrícula del cuaderno */}
        <div className="mt-12 rounded-3xl border border-gris-1 cuadricula px-5 py-7 sm:p-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">Seguro te pasó</p>
          <p className="mt-2 text-2xl sm:text-3xl font-light tracking-tight">¿Te suena alguna de estas?</p>
          <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-6">
            {[
              ["caja-de-zapatos", "La caja de zapatos"],
              ["libros-apilados", "Los libros apilados"],
              ["la-mesada", "La mesada"],
            ].map(([b, t]) => (
              <li key={b} className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/bocetos/linea/${b}.png`} alt={`Boceto: ${t.toLowerCase()} como escritorio improvisado`} className="mx-auto aspect-[6/5] w-full object-contain p-1" loading="lazy" />
                <p className="mt-1 text-[12px] sm:text-sm leading-tight text-gris-4">{t}</p>
              </li>
            ))}
          </ul>
          <p className="mt-7 max-w-xl text-[16px] sm:text-lg leading-relaxed text-gris-4">
            Nosotros también las hicimos. Por eso creamos Glasspot:{" "}
            <strong className="font-medium text-tinta">
              para que más personas como nosotros puedan trabajar un rato de pie, sin improvisaciones.
            </strong>
          </p>
        </div>
      </Seccion>

      {/* 04 · LA IDEA — la naturaleza del producto, en tres pasos */}
      <Seccion id="complemento" etiqueta="Un complemento, no un reemplazo" className="mx-auto max-w-5xl px-5 pt-24 sm:pt-32">
        <Etiqueta>La idea</Etiqueta>
        <Titulo>
          No cambies tu escritorio.
          <br />
          Cambiá tu rutina.
        </Titulo>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-gris-4">
          Glasspot no reemplaza tu escritorio: le suma un hábito,{" "}
          <strong className="font-medium text-tinta">cortar la sentada cada tanto</strong>. Con una diferencia:{" "}
          <strong className="font-medium text-tinta">te levantás de la silla, no de tu trabajo</strong>.
        </p>
        <Pasos
          items={[
            {
              src: "/bocetos/sentate.jpg",
              alt: "Boceto: persona sentada trabajando en su escritorio de siempre",
              t: "Seguís en tu escritorio.",
              d: "El de todos los días. Glasspot no lo reemplaza: lo complementa, para que cambies de postura y le des un respiro a tu cuerpo sin dejar de trabajar.",
            },
            {
              src: "/bocetos/levantate.jpg",
              alt: "Boceto: persona de pie trabajando con la notebook sobre el escritorio de ventana",
              t: "Te parás un rato en la ventana.",
              d: "Seguís con lo tuyo, pero de pie: una pausa de la silla, no del trabajo. En un espacio que hoy no usás, con luz natural y vista. Para tareas cortas, no para todo el día.",
            },
            {
              src: "/bocetos/movete.jpg",
              alt: "Boceto: persona estirándose junto a la ventana con el escritorio plegado contra el vidrio",
              t: "Lo plegás y cerrás la cortina.",
              d: "No se desmonta y no ocupa espacio: queda en el vidrio, esperando tu próxima pausa.",
            },
          ]}
        />
        <div className="mt-10 rounded-3xl border border-gris-1 cuadricula p-6 sm:p-8">
          <p className="max-w-2xl text-lg sm:text-xl font-light leading-snug">
            Queremos que trabajar un rato de pie sea un hábito al alcance de cualquiera.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {["Sin grandes gastos", "Sin necesitar más espacio", "Sin cambiar tus muebles"].map((x) => (
              <li key={x} className="rounded-full border border-gris-2 bg-papel/80 px-3 py-1.5">
                {x}
              </li>
            ))}
            <li className="rounded-full bg-tinta px-3 py-1.5 text-papel">A favor de tu salud</li>
          </ul>
        </div>
      </Seccion>

      {/* 05 · EL PRODUCTO */}

      {/* PROBALO: IA en tu ventana + 3D/AR a pedido */}
      <Seccion id="probar-seccion" etiqueta="Probalo en tu ventana" className="mx-auto max-w-3xl px-5 pt-24 sm:pt-32">
        <div id="probar" className="scroll-mt-6">
          <ProbarEnTuVentana />
        </div>
        <div className="mt-6">
          <Ver3D product={product} />
        </div>
      </Seccion>

      {/* POR QUÉ GLASSPOT — pilar fundacional: comparación honesta con los escritorios elevables */}
      <Seccion id="comparativa" etiqueta="Por qué glasspot" className="mx-auto max-w-3xl px-5 pt-24 sm:pt-32">
        <Comparativa />
      </Seccion>

      <Seccion id="reserva" etiqueta="Reservá tu precio" className="mx-auto max-w-xl px-5 pt-24 sm:pt-32">
        <TituloReserva />
        <div className="mt-7">
          <ReservaInline />
        </div>
      </Seccion>

      {/* 07 · PREGUNTAS */}
      <Seccion id="preguntas" etiqueta="Preguntas frecuentes" className="mx-auto max-w-3xl px-5 pt-24 sm:pt-32">
        <Etiqueta>Preguntas honestas</Etiqueta>
        <div className="mt-5">
          <Preguntas items={PREGUNTAS} />
        </div>
        <p className="mt-10 text-center text-sm text-gris-3">Pequeños cambios. Grandes impactos.</p>
      </Seccion>

      <CtaFija />
    </div>
  );
}
