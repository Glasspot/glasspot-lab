"use client";

import { Suspense, useState } from "react";
import { Experience } from "@/components/experience/Experience";
import { track } from "@/lib/analytics";

/** Botón que abre la experiencia con IA dentro de la misma página. */
export function ProbarEnTuVentana() {
  const [abierta, setAbierta] = useState(false);
  if (!abierta) {
    const abrir = () => {
      track("section_viewed", { product: "escritorio", section: "probar-ia" });
      setAbierta(true);
    };
    return (
      <div className="overflow-hidden rounded-3xl border border-tinta bg-white">
        {/* Visor tipo cámara sobre una escena: muestra en un vistazo qué hace la IA */}
        <button type="button" onClick={abrir} className="relative block aspect-[16/11] w-full overflow-hidden" aria-label="Probalo con la foto de tu ventana">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/productos/escritorio/escenas/vista.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[50%_45%]"
            loading="lazy"
          />
          <span aria-hidden className="absolute inset-0 bg-black/10" />
          {/* esquinas del visor */}
          {["left-4 top-4 border-l-2 border-t-2", "right-4 top-4 border-r-2 border-t-2", "left-4 bottom-4 border-l-2 border-b-2", "right-4 bottom-4 border-r-2 border-b-2"].map((c) => (
            <span key={c} aria-hidden className={`absolute h-7 w-7 border-white ${c}`} />
          ))}
          <span aria-hidden className="escaneo-loop absolute inset-y-6 w-px bg-white/90" />
          <span className="absolute left-7 top-7 rounded-full bg-white/90 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-tinta">
            IA · Gratis
          </span>
        </button>
        <div className="p-5 sm:p-7">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">Probalo antes de reservar</p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-light tracking-tight">¿Cómo quedaría en tu ventana?</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-gris-4">
            Sacale una foto a tu ventana y nuestra IA te muestra el escritorio ahí, en tu espacio. Tarda un minuto.
          </p>
          <button
            type="button"
            onClick={abrir}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-tinta px-7 text-[15px] font-medium text-papel sm:w-auto"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            Probalo con tu ventana
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-3xl border border-gris-1 bg-white p-5 sm:p-8">
      <Suspense fallback={null}>
        <Experience slug="escritorio" embebido />
      </Suspense>
    </div>
  );
}
