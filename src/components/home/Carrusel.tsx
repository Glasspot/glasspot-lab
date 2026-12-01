"use client";

import { useRef, useState } from "react";
import { track } from "@/lib/analytics";

export type FotoCarrusel = { src: string; alt: string; pie: string };

/** Carrusel deslizable de fotos reales del prototipo. */
export function Carrusel({ fotos }: { fotos: FotoCarrusel[] }) {
  const pista = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const movido = useRef(false);

  function alDesplazar() {
    const el = pista.current;
    if (!el) return;
    const ancho = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
    const i = Math.round(el.scrollLeft / (ancho + 12));
    if (i !== actual) setActual(Math.min(fotos.length - 1, Math.max(0, i)));
    if (!movido.current && el.scrollLeft > 20) {
      movido.current = true;
      track("section_viewed", { product: "escritorio", section: "carrusel-deslizado" });
    }
  }

  function ir(delta: number) {
    const el = pista.current;
    if (!el) return;
    const ancho = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
    el.scrollBy({ left: delta * (ancho + 12), behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div
        ref={pista}
        onScroll={alDesplazar}
        className="carrusel -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0"
        aria-roledescription="carrusel"
      >
        {fotos.map((f, i) => (
          <figure
            key={f.src}
            className="relative w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl border border-gris-1 bg-white sm:w-[31%]"
            aria-label={`${i + 1} de ${fotos.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 pb-3 pt-10 text-sm text-white">
              {f.pie}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1.5" aria-hidden>
          {fotos.map((f, i) => (
            <span key={f.src} className={`h-1.5 rounded-full transition-all ${i === actual ? "w-5 bg-tinta" : "w-1.5 bg-gris-2"}`} />
          ))}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className="h-10 w-10 rounded-full border border-gris-2 text-lg hover:bg-white">
            ←
          </button>
          <button type="button" onClick={() => ir(1)} aria-label="Foto siguiente" className="h-10 w-10 rounded-full border border-gris-2 text-lg hover:bg-white">
            →
          </button>
        </div>
      </div>
    </div>
  );
}
