"use client";

import { Suspense, useState } from "react";
import { Experience } from "@/components/experience/Experience";

/** Abre la experiencia con IA dentro de la misma página. */
export function ProbarEnTuVentana() {
  const [abierta, setAbierta] = useState(false);
  if (!abierta) {
    return (
      <div className="rounded-3xl border border-gris-1 bg-white p-6 sm:p-10 text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-gris-3">Experiencia Lab</p>
        <p className="mt-3 text-2xl sm:text-3xl font-light tracking-tight">¿Cómo quedaría en tu ventana?</p>
        <p className="mt-3 mx-auto max-w-md text-[15px] leading-relaxed text-gris-4">
          Sacale una foto a la ventana donde trabajarías y te mostramos una imagen ilustrativa con el escritorio
          instalado. Tarda alrededor de un minuto.
        </p>
        <button
          type="button"
          onClick={() => setAbierta(true)}
          className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-tinta px-7 text-[15px] font-medium text-papel"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          Probalo en tu ventana
        </button>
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
