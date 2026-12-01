"use client";

import { Suspense, useState } from "react";
import { Experience } from "@/components/experience/Experience";

/** Botón que abre la experiencia con IA dentro de la misma página. */
export function ProbarEnTuVentana() {
  const [abierta, setAbierta] = useState(false);
  if (!abierta) {
    return (
      <div className="flex flex-col items-start gap-3">
        <button
          type="button"
          onClick={() => setAbierta(true)}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-tinta px-7 text-[15px] font-medium text-papel"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          Probalo en tu ventana
        </button>
        <p className="text-sm text-gris-3">Sacale una foto a tu ventana y te mostramos cómo quedaría. Tarda un minuto.</p>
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
