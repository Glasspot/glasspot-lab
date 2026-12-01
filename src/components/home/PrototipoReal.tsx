"use client";

import { useRef } from "react";
import { track } from "@/lib/analytics";
import { Carrusel, type FotoCarrusel } from "./Carrusel";
import { VideoReal } from "./VideoReal";

const R = "/productos/escritorio/real/";
const FOTOS: FotoCarrusel[] = [
  { src: R + "ventana-verde.jpg", alt: "Notebook sobre el escritorio en una ventana con árboles", pie: "Con vista a los árboles" },
  { src: R + "trabajando.jpg", alt: "Persona trabajando con su notebook junto a la ventana", pie: "Un rato de trabajo junto al vidrio" },
  { src: R + "vista-ciudad.jpg", alt: "Escritorio desplegado frente a la ciudad", pie: "Otra postura, otro paisaje" },
  { src: R + "notebook-noche.jpg", alt: "Notebook encendida sobre el escritorio, de noche", pie: "También de noche" },
  { src: R + "living.jpg", alt: "Living con el escritorio instalado en la ventana", pie: "Sin ocupar lugar en el piso" },
  { src: R + "plegado-lateral.jpg", alt: "Escritorio plegado contra el vidrio", pie: "Plegado contra el vidrio" },
  { src: R + "ventosas.jpg", alt: "Detalle de las ventosas dobles y la bisagra", pie: "Ventosas dobles de vacío" },
  { src: R + "desayuno.jpg", alt: "Desayuno sobre el escritorio al sol", pie: "Y para el desayuno" },
];

/** Link discreto que abre las fotos y videos reales del prototipo. */
export function PrototipoReal() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          ref.current?.showModal();
          track("section_viewed", { product: "escritorio", section: "prototipo-real" });
        }}
        className="text-[15px] text-tinta underline underline-offset-4 decoration-gris-2 hover:decoration-tinta"
      >
        Ver el prototipo real →
      </button>
      <dialog
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
        className="m-auto w-[min(100%-1.5rem,56rem)] max-h-[90dvh] overflow-y-auto rounded-3xl bg-papel p-0 backdrop:bg-black/50"
      >
        <div className="p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">Sin renders</p>
              <p className="mt-2 text-2xl font-light tracking-tight">El prototipo real, en ventanas reales.</p>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Cerrar"
              className="h-10 w-10 shrink-0 rounded-full border border-gris-2 text-lg"
            >
              ×
            </button>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <figure>
              <VideoReal id="ventana" src={R + "video-ventana.mp4"} poster={R + "video-ventana.jpg"} alt="Video real del prototipo instalado en una ventana" className="aspect-[9/16]" />
              <figcaption className="mt-2 text-sm text-gris-4">En la ventana, listo para usar.</figcaption>
            </figure>
            <figure>
              <VideoReal id="plegado" src={R + "video-plegado.mp4"} poster={R + "video-plegado.jpg"} alt="Video real: se pliega la tapa y se baja la cortina" className="aspect-[9/16]" />
              <figcaption className="mt-2 text-sm text-gris-4">Lo plegás y bajás la cortina.</figcaption>
            </figure>
          </div>
          <div className="mt-8">
            <Carrusel fotos={FOTOS} />
          </div>
        </div>
      </dialog>
    </>
  );
}
