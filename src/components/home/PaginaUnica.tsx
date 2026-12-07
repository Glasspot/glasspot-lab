import { getProduct, type Product } from "@/content/products";
import { PageViewTracker } from "@/components/PageViewTracker";
import { Viewer3D } from "@/components/Viewer3D";
import { Seccion } from "./Seccion";
import { HeroVivo } from "./HeroVivo";
import { BotonIr } from "./BotonIr";
import { HorasSentado } from "./HorasSentado";
import { MicroPausa } from "./MicroPausa";
import { ProbarEnTuVentana } from "./ProbarEnTuVentana";
import { PrototipoReal } from "./PrototipoReal";
import { ReservaInline } from "./ReservaInline";
import { CtaFija } from "./CtaFija";
import { TituloReserva } from "./TituloReserva";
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

function Bocetos({ items }: { items: { src: string; alt: string; t: string; d: string }[] }) {
  // Celular: tarjetas grandes que se deslizan de costado. Compu: tres columnas.
  return (
    <div className="carrusel -mx-5 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0">
      {items.map(({ src, alt, t, d }) => (
        <div key={t} className="w-[74%] shrink-0 snap-center sm:w-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full rounded-2xl border border-gris-1 object-cover" />
          <p className="mt-3 text-lg font-light leading-tight">{t}</p>
          <p className="mt-1 text-sm text-gris-4 leading-snug">{d}</p>
        </div>
      ))}
    </div>
  );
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
    r: "En un vidrio liso, limpio y sin polvo ni grasa, donde entren las dos ventosas. También en azulejo, porcelanato, mármol o metal liso. Si querés comprobarlo, probalo con la foto de tu ventana o con la realidad aumentada.",
  },
  {
    p: "¿Cuánto peso aguanta?",
    r: "Lo estamos ensayando. Está pensado para una notebook y apoyar las manos mientras trabajás. Vamos a publicar la carga validada antes de lanzarlo: preferimos no prometer un número que todavía no comprobamos.",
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
    r: "Es gratis y sin compromiso: no pagás nada ni te comprometés a comprar. Los primeros 50 que reserven tienen un 20% menos: $120.000 en lugar de $150.000. Si lo lanzamos, te avisamos y tenés 15 días para comprarlo a ese precio. Una reserva por persona. Todavía no hay fecha de lanzamiento.",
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
              <span className="block text-gris-4">Tu ventana es el escritorio que no sabías que tenías.</span>
            </h1>
            <p className="mt-5 max-w-md text-[17px] sm:text-lg leading-relaxed text-gris-4">
              Se fija al vidrio para que trabajes un rato de pie y le des un respiro a tu cuerpo. Sin perforar. Y cuando no
              lo usás, lo plegás, cerrás la cortina y no ocupa lugar.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <BotonIr a="complemento">Ver cómo funciona</BotonIr>
              <BotonIr a="reserva" variante="secundario" evento="price_direct_clicked">
                Reservá tu precio
              </BotonIr>
            </div>
          </div>
          <HeroVivo />
        </div>
      </Seccion>

      {/* 02 · TUS HORAS SENTADO — sigue a la pregunta del título */}
      <Seccion id="horas" etiqueta="Tus horas sentado" className="mx-auto max-w-5xl px-5 pt-24 sm:pt-32">
        <HorasSentado />
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-6">
          {[
            ["3/4", "de la jornada laboral la pasamos sentados", "NIHR, 2022"],
            ["63,7 min", "menos sentados por día, con pausas y un escritorio para estar de pie", "BMJ, 2022"],
            ["≤ 10 min", "de pausa: un poco más de energía y menos fatiga", "PLOS ONE, 2022"],
          ].map(([n, t, f]) => (
            <div key={n} className="border-t border-tinta pt-3">
              <p className="text-2xl sm:text-4xl font-light tracking-tight">{n}</p>
              <p className="mt-1 text-xs sm:text-sm leading-snug text-gris-4">{t}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-gris-3">{f}</p>
            </div>
          ))}
        </div>
      </Seccion>

      {/* 03 · LOS QUE YA LO INTENTARON */}
      <Seccion id="identificacion" etiqueta="El problema" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <Etiqueta>También nos pasa</Etiqueta>
        <Titulo>¿Alguna vez improvisaste un escritorio para trabajar de pie?</Titulo>
        <Bocetos
          items={[
            { src: "/bocetos/caja-de-zapatos.jpg", alt: "Boceto: notebook sobre una caja de zapatos encima de una mesa", t: "Una caja de zapatos.", d: "Lo que había a mano." },
            { src: "/bocetos/libros-apilados.jpg", alt: "Boceto: notebook sobre una pila de libros", t: "Libros apilados.", d: "Otra altura, sin otro mueble." },
            { src: "/bocetos/la-mesada.jpg", alt: "Boceto: notebook sobre la mesada de la cocina", t: "La mesada.", d: "Cambiar de lugar." },
          ]}
        />
        <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-gris-4">
          Nosotros también. Muestran algo valioso: las ganas de cuidarse en medio de una jornada real. Pensamos que
          tenía que existir una forma más simple.
        </p>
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
          Glasspot no reemplaza tu escritorio: le suma un hábito, la{" "}
          <strong className="font-medium text-tinta">pausa activa</strong>. Con una diferencia:{" "}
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
            Queremos que la pausa activa sea un hábito al alcance de cualquiera.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {["Sin grandes gastos", "Sin necesitar más espacio", "Sin cambiar tus muebles"].map((x) => (
              <li key={x} className="rounded-full border border-gris-2 bg-papel/80 px-3 py-1.5">
                {x}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7">
          <MicroPausa />
        </div>
      </Seccion>

      {/* 05 · EL PRODUCTO */}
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
        {product.modelo3d && (
          <Viewer3D
            src={product.modelo3d}
            alt="Modelo 3D del escritorio de ventana"
            product="escritorio"
            orbita={product.orbita3d}
            ar={product.ar}
          />
        )}
        <div id="probar" className="mt-8 scroll-mt-6">
          <ProbarEnTuVentana />
        </div>
        <div className="mt-6">
          <PrototipoReal />
        </div>
      </Seccion>

      {/* 06 · RESERVA */}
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
