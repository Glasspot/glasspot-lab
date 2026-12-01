import { formatPrice, getProduct, type Product } from "@/content/products";
import { PageViewTracker } from "@/components/PageViewTracker";
import { Viewer3D } from "@/components/Viewer3D";
import { Seccion } from "./Seccion";
import { BotonIr } from "./BotonIr";
import { HorasSentado } from "./HorasSentado";
import { MicroPausa } from "./MicroPausa";
import { ProbarEnTuVentana } from "./ProbarEnTuVentana";
import { ReservaInline } from "./ReservaInline";
import { CtaFija } from "./CtaFija";
import { Preguntas, type Pregunta } from "./Preguntas";
import { Fuente } from "./Fuente";
import {
  CajaDeZapatos,
  CambiaDePaisaje,
  DesplegarYEmpezar,
  LaMesada,
  Levantate,
  LibrosApilados,
  Movete,
  PlegadoConCortina,
  PrepararCadaVez,
  Sentate,
} from "./Ilustraciones";

/**
 * Espacios reservados para material real que falta (fotos y video del
 * fundador y del prototipo). En true se muestran recuadros punteados para
 * revisar la página; antes de publicarla para todos, reemplazar o poner en false.
 */
const MOSTRAR_ESPACIOS = true;

function Espacio({ texto, className = "" }: { texto: string; className?: string }) {
  if (!MOSTRAR_ESPACIOS) return null;
  return (
    <div
      className={`flex items-center justify-center rounded-2xl border-2 border-dashed border-gris-2 bg-white/60 p-6 text-center text-sm text-gris-3 ${className}`}
    >
      <span>
        <span className="block text-[11px] uppercase tracking-[0.18em]">Espacio reservado</span>
        <span className="mt-1 block">{texto}</span>
      </span>
    </div>
  );
}

function Etiqueta({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">{children}</p>;
}

function Titulo({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`mt-3 text-[30px] leading-[1.1] sm:text-5xl font-light tracking-tight ${className}`}>{children}</h2>;
}

function Foto({ src, alt, nota, className = "" }: { src: string; alt: string; nota: string; className?: string }) {
  return (
    <figure className={`relative overflow-hidden rounded-2xl border border-gris-1 bg-white ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      <figcaption className="absolute left-3 top-3 rounded-full bg-papel/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-gris-4">
        {nota}
      </figcaption>
    </figure>
  );
}

const PREGUNTAS: Pregunta[] = [
  {
    p: "¿Reemplaza a mi escritorio?",
    r: "No. Es un complemento: tu escritorio de siempre sigue siendo parte del día. Glasspot te da otro lugar para hacer algunas tareas de pie y cambiar de postura.",
  },
  {
    p: "¿En qué ventanas se puede usar?",
    r: "En un vidrio liso, limpio y sin polvo ni grasa, donde entren las dos ventosas (la tapa mide 40 × 30 cm). También en azulejo, porcelanato, mármol o metal liso. Si querés comprobarlo, probalo con la foto de tu ventana o con la realidad aumentada.",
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
    p: "¿Hay que perforar o usar herramientas?",
    r: "No se perfora nada. Se coloca a mano sobre el vidrio.",
  },
  {
    p: "¿A qué altura lo pongo?",
    r: "Donde te quede cómodo. Para trabajar de pie, una referencia común es que el teclado quede más o menos a la altura de los codos. No hay una postura perfecta: la idea es poder alternar.",
  },
  {
    p: "¿Qué significa reservar mi precio?",
    r: "Es gratis y sin compromiso: no pagás nada ni te comprometés a comprar. Si lo lanzamos, te avisamos y te respetamos el precio de lanzamiento. Todavía no hay fecha.",
  },
  {
    p: "¿Por qué todavía no se puede comprar?",
    r: "Porque estamos en etapa Lab: antes de fabricar queremos saber si de verdad le sirve a la gente, terminar los ensayos de seguridad y ajustar el diseño con lo que nos cuentes.",
  },
];

export function PaginaUnica() {
  const product = getProduct("escritorio") as Product;
  const precio = formatPrice(product.precios[0], product.moneda);

  return (
    <div className="pb-24 sm:pb-10">
      <PageViewTracker page="concepto" product="escritorio" />

      {/* 01 · INICIO */}
      <Seccion id="inicio" etiqueta="Inicio" className="mx-auto max-w-5xl px-5 pt-4 sm:pt-10">
        <div className="grid items-center gap-8 sm:grid-cols-[1.05fr_1fr] sm:gap-12">
          <div className="aparecer">
            <Etiqueta>Glasspot Lab · Bienestar cotidiano</Etiqueta>
            <h1 className="mt-4 text-[40px] leading-[1.02] sm:text-[64px] font-light tracking-tight">
              No cambies tu escritorio.
              <br />
              Cambiá tu rutina.
            </h1>
            <p className="mt-5 max-w-md text-[17px] sm:text-xl leading-relaxed text-gris-4">
              Un escritorio que se fija a tu ventana para que puedas trabajar un rato de pie. Sin perforar y sin
              ocupar lugar.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <BotonIr a="probar">Probalo en tu ventana</BotonIr>
              <BotonIr a="reserva" variante="secundario" evento="price_direct_clicked">
                Reservá tu precio
              </BotonIr>
            </div>
          </div>
          <figure className="relative overflow-hidden rounded-3xl border border-gris-1 bg-white aparecer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/productos/escritorio/usos/de-pie.jpg"
              alt="Persona trabajando de pie con su notebook sobre un escritorio de ventana"
              className="aspect-[4/4.4] w-full object-cover object-[50%_20%]"
            />
            <figcaption className="absolute left-3 top-3 rounded-full bg-papel/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-gris-4">
              Imagen ilustrativa
            </figcaption>
          </figure>
        </div>
      </Seccion>

      {/* 02 · IDENTIFICACIÓN */}
      <Seccion id="identificacion" etiqueta="¿Alguna vez improvisaste un escritorio?" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <Etiqueta>También nos pasa</Etiqueta>
        <Titulo>¿Alguna vez improvisaste un escritorio para trabajar de pie?</Titulo>
        <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { C: CajaDeZapatos, t: "Una caja de zapatos.", d: "Para levantar la notebook con lo que había a mano." },
            { C: LibrosApilados, t: "Libros apilados.", d: "Otra altura, sin comprar otro mueble." },
            { C: LaMesada, t: "La mesada.", d: "Cambiar de lugar para seguir trabajando de pie." },
          ].map(({ C, t, d }) => (
            <div key={t}>
              <C titulo={t} className="w-full rounded-xl sm:rounded-2xl border border-gris-1" />
              <p className="mt-2 sm:mt-3 text-[15px] sm:text-lg font-light leading-tight">{t}</p>
              <p className="mt-1 text-xs sm:text-sm text-gris-4 leading-snug">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-2xl text-[17px] leading-relaxed text-gris-4">
          No nos reímos de esas soluciones: las usamos. Muestran algo valioso, las ganas de cuidarse en medio de una
          jornada real. Pensamos que tenía que existir una forma más simple.
        </p>
      </Seccion>

      {/* 03 · TUS HORAS */}
      <Seccion id="horas" etiqueta="Tus horas sentado" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <HorasSentado />
      </Seccion>

      {/* 04 · COMPLEMENTO */}
      <Seccion id="complemento" etiqueta="Un complemento, no un reemplazo" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <Etiqueta>La idea</Etiqueta>
        <Titulo>Un complemento. No un reemplazo.</Titulo>
        <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { C: Sentate, t: "Sentate.", d: "Tu escritorio de siempre sigue siendo parte de tu día." },
            { C: Levantate, t: "Levantate.", d: "Glasspot te deja cambiar de postura y seguir con algunas tareas." },
            { C: Movete, t: "Movete.", d: "Caminá o estirate en las pausas. A tu ritmo." },
          ].map(({ C, t, d }) => (
            <div key={t}>
              <C titulo={t} className="w-full rounded-xl sm:rounded-2xl border border-gris-1" />
              <p className="mt-2 sm:mt-3 text-lg sm:text-2xl font-light">{t}</p>
              <p className="mt-1 text-xs sm:text-sm text-gris-4 leading-snug">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-gris-3">
          Alternar posturas no es hacer ejercicio, y estar de pie todo el día tampoco es el objetivo.
        </p>
        <div className="mt-10">
          <MicroPausa />
        </div>
      </Seccion>

      {/* 05 · PRODUCTO */}
      <Seccion id="producto" etiqueta="El escritorio de ventana" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <Etiqueta>El escritorio de ventana</Etiqueta>
        <Titulo>Que levantarte no sea otra tarea pendiente.</Titulo>
        <div className="mt-8 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div>
            <PrepararCadaVez titulo="Preparar cada vez" className="w-full rounded-2xl border border-gris-1" />
            <p className="mt-3 text-lg font-light">Antes: preparar cada vez.</p>
            <p className="mt-1 text-sm text-gris-4">Buscar, apilar, acomodar y volver a guardar.</p>
          </div>
          <span aria-hidden className="hidden text-3xl font-light text-gris-3 sm:block">→</span>
          <div>
            <DesplegarYEmpezar titulo="Desplegar y empezar" className="w-full rounded-2xl border border-gris-1" />
            <p className="mt-3 text-lg font-light">Con Glasspot: desplegar y empezar.</p>
            <p className="mt-1 text-sm text-gris-4">Queda instalado en el vidrio, listo para la próxima vez.</p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            { C: DesplegarYEmpezar, t: "Siempre listo.", d: "No hay que armarlo en cada pausa." },
            { C: PlegadoConCortina, t: "Plegalo y seguí.", d: "Sacás la notebook, plegás la tapa y cerrás la cortina." },
            { C: CambiaDePaisaje, t: "Cambiá de paisaje.", d: "Luz natural y vista mientras trabajás." },
          ].map(({ C, t, d }) => (
            <div key={t} className="flex gap-4 sm:block">
              <C titulo={t} className="w-28 shrink-0 rounded-xl border border-gris-1 sm:w-full sm:rounded-2xl" />
              <div>
                <p className="text-lg font-light sm:mt-3">{t}</p>
                <p className="mt-1 text-sm text-gris-4">{d}</p>
              </div>
            </div>
          ))}
        </div>

        <Espacio
          className="mx-auto mt-10 aspect-video max-w-3xl"
          texto="Video corto real: desplegar el escritorio, trabajar de pie, plegarlo y cerrar la cortina (15–25 s)."
        />

        <div className="mx-auto mt-6 max-w-3xl">
          {product.modelo3d && (
            <Viewer3D
              src={product.modelo3d}
              alt="Modelo 3D del escritorio de ventana"
              product="escritorio"
              orbita={product.orbita3d}
              ar={product.ar}
            />
          )}
        </div>

        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          {[
            ["Tapa", "Guatambú multilaminado, 18 mm"],
            ["Medidas", "40 × 30 cm"],
            ["Fijación", "Ventosas dobles de vacío"],
            ["Instalación", "Sin perforar"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-gris-1 bg-white p-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-gris-3">{k}</p>
              <p className="mt-1">{v}</p>
            </div>
          ))}
        </div>
      </Seccion>

      {/* 06 · PROBARLO */}
      <Seccion id="probar" etiqueta="Probalo en tu ventana" className="mx-auto max-w-3xl px-5 pt-16 sm:pt-20">
        <ProbarEnTuVentana />
      </Seccion>

      {/* 07 · HISTORIA */}
      <Seccion id="historia" etiqueta="Nuestra historia" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <Etiqueta>Glasspot Lab</Etiqueta>
        <Titulo>También nos pasa.</Titulo>
        <div className="mt-8 grid gap-8 sm:grid-cols-[1fr_1.1fr] sm:gap-12">
          <div>
            <p className="text-[17px] leading-relaxed text-gris-4">
              Nos sentamos a trabajar. Una reunión se convierte en tres. Cuando miramos el reloj, pasaron horas.
              Glasspot nació de esa experiencia: no queremos imponerte una postura ni venderte una transformación
              imposible. Queremos que un cambio chico sea fácil de repetir todos los días.
            </p>
            <blockquote className="mt-8 border-l-2 border-tinta pl-5">
              <p className="text-xl font-light leading-snug">
                “Somos un grupo de personas comunes y corrientes que pasan por este problema diariamente y que
                quieren compartir una solución para el resto de las personas que están en la misma situación.”
              </p>
              <footer className="mt-3 text-sm text-gris-3">Martín Pessini, fundador de Glasspot</footer>
            </blockquote>
            <Espacio className="mt-8 aspect-[4/3]" texto="Foto de Martín con el prototipo (natural, sin pose de estudio)." />
          </div>
          <div>
            <ol className="relative space-y-6 border-l border-gris-2 pl-6">
              {[
                ["Julio 2025", "Primer concepto: una tapa plegable para la ventana, sujeta con ventosas dobles."],
                ["Octubre 2025", "Buscamos fabricantes y nos ocupamos de un riesgo real: ventosas expuestas al sol y a la temperatura."],
                ["Diciembre 2025", "Comparamos materiales y muestras de ventosas. El motivo ya estaba claro: pausas y trabajo de pie."],
                ["2026", "Prototipos, ventosas y materiales a prueba, antes de prometer nada."],
                ["Hoy", "Abrimos el Lab: te mostramos lo que hicimos y te preguntamos si te sirve."],
              ].map(([f, t]) => (
                <li key={f} className="relative">
                  <span aria-hidden className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full bg-tinta" />
                  <p className="text-[11px] uppercase tracking-[0.16em] text-gris-3">{f}</p>
                  <p className="mt-1 text-[15px] leading-relaxed">{t}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <Foto src="/productos/escritorio/usos/decorativo-real.jpg" alt="Prototipo instalado en una ventana, con un mate y un parlante" nota="Prototipo real" className="aspect-[4/5]" />
              <Foto src="/productos/escritorio/usos/plegado-real.jpg" alt="Prototipo plegado contra el vidrio" nota="Prototipo plegado" className="aspect-[4/5]" />
            </div>
          </div>
        </div>
      </Seccion>

      {/* 08 · RESERVA */}
      <Seccion id="reserva" etiqueta="Reservá tu precio" className="mx-auto max-w-xl px-5 pt-20 sm:pt-28">
        <Etiqueta>Sumate al Lab</Etiqueta>
        <Titulo className="mb-8">Si te sirve, contanos.</Titulo>
        <ReservaInline />
      </Seccion>

      {/* 09 · EVIDENCIA */}
      <Seccion id="evidencia" etiqueta="Lo que dice la evidencia" className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <Etiqueta>Lo que dice la evidencia</Etiqueta>
        <Titulo>Datos que abren preguntas, no promesas.</Titulo>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-gris-1 bg-white p-6">
            <p className="text-5xl font-light tracking-tight">31%</p>
            <p className="mt-3 text-[15px] leading-relaxed">
              de los adultos del mundo no alcanzó en 2022 la actividad física recomendada: unos 1.800 millones de personas.
            </p>
            <p className="mt-4 text-xs text-gris-3 leading-relaxed">
              Actividad insuficiente no es lo mismo que pasar horas sentado.{" "}
              <Fuente id="oms" href="https://www.who.int/news/item/26-06-2024-nearly-1.8-billion-adults-at-risk-of-disease-from-not-doing-enough-physical-activity">
                OMS, 2024
              </Fuente>
            </p>
          </div>
          <div className="rounded-3xl border border-gris-1 bg-white p-6">
            <p className="text-5xl font-light tracking-tight">63,7 min</p>
            <p className="mt-3 text-[15px] leading-relaxed">
              menos por día pasaron sentados oficinistas que, durante 12 meses, combinaron un programa de pausas con
              un escritorio para estar de pie.
            </p>
            <p className="mt-4 text-xs text-gris-3 leading-relaxed">
              Ensayo con 756 personas. No es un resultado de Glasspot.{" "}
              <Fuente id="bmj" href="https://doi.org/10.1136/bmj-2021-069288">
                Edwardson et al., BMJ 2022
              </Fuente>
            </p>
          </div>
          <div className="rounded-3xl border border-gris-1 bg-white p-6">
            <p className="text-5xl font-light tracking-tight">≤ 10 min</p>
            <p className="mt-3 text-[15px] leading-relaxed">
              Las micropausas de hasta 10 minutos se asociaron con un poco más de energía y un poco menos de fatiga.
            </p>
            <p className="mt-4 text-xs text-gris-3 leading-relaxed">
              Revisión de 22 estudios (2.335 personas); efecto pequeño y sin mejora general del rendimiento.{" "}
              <Fuente id="plos" href="https://doi.org/10.1371/journal.pone.0272460">
                Albulescu et al., PLOS ONE 2022
              </Fuente>
            </p>
          </div>
        </div>
        <p className="mt-6 max-w-2xl text-sm text-gris-3 leading-relaxed">
          Glasspot es una herramienta, no un tratamiento. No reemplaza el ejercicio ni la consulta con un
          profesional de la salud.
        </p>
      </Seccion>

      {/* 10 · PREGUNTAS */}
      <Seccion id="preguntas" etiqueta="Preguntas frecuentes" className="mx-auto max-w-3xl px-5 pt-20 sm:pt-28">
        <Etiqueta>Preguntas honestas</Etiqueta>
        <Titulo className="mb-8">Lo que nos preguntan.</Titulo>
        <Preguntas items={PREGUNTAS} />
      </Seccion>

      {/* 11 · CIERRE */}
      <section className="mx-auto max-w-5xl px-5 pt-20 sm:pt-28">
        <div className="rounded-3xl bg-tinta px-6 py-14 text-center text-papel sm:py-20">
          <p className="text-[34px] leading-[1.05] sm:text-6xl font-light tracking-tight">
            Pequeños cambios.
            <br />
            Grandes impactos.
          </p>
          <p className="mx-auto mt-5 max-w-md text-papel/70">
            La salud de las personas es el propósito. El escritorio de ventana es nuestra primera herramienta.
          </p>
          <div className="mt-8">
            <BotonIr a="reserva" variante="claro" evento="price_direct_clicked">
              Reservá tu precio · {precio}
            </BotonIr>
          </div>
        </div>
      </section>

      <CtaFija precio={precio} />
    </div>
  );
}
