"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

/**
 * Encuesta opcional después de reservar (10/12/2026): separa reservas calificadas de curiosidad
 * y releva la objeción principal. La reserva ya está guardada: no agrega fricción.
 */
const INTENCION = [
  ["si", "Sí"],
  ["probablemente", "Probablemente"],
  ["depende", "Depende"],
  ["curiosidad", "Solo me dio curiosidad"],
] as const;
const OBJECION = [
  ["nada", "Nada, me convence"],
  ["seguridad", "La seguridad"],
  ["precio", "El precio"],
  ["compatibilidad", "Si entra en mi ventana"],
  ["utilidad", "Si lo voy a usar"],
  ["entrega", "La entrega"],
] as const;

export function EncuestaPostReserva({ product }: { product: string }) {
  const [intencion, setIntencion] = useState<string | null>(null);
  const [objecion, setObjecion] = useState<string | null>(null);

  const chip = (activo: boolean) =>
    `min-h-10 rounded-full border px-4 text-sm transition-colors ${
      activo ? "border-tinta bg-tinta text-papel" : "border-gris-2 bg-white text-tinta hover:border-tinta"
    }`;

  if (objecion) return <p className="mt-8 text-sm text-gris-4">¡Gracias! Nos ayuda muchísimo.</p>;

  return (
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-gris-1 bg-white p-5 text-left">
      <p className="text-[11px] uppercase tracking-[0.18em] text-gris-3">Opcional · 2 toques</p>
      {!intencion ? (
        <>
          <p className="mt-2 text-[15px] text-tinta">Si estuviera disponible hoy a este precio, ¿lo comprarías?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {INTENCION.map(([v, t]) => (
              <button
                key={v}
                type="button"
                className={chip(false)}
                onClick={() => {
                  setIntencion(v);
                  track("post_reserve_intent", { product, answer: v });
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-[15px] text-tinta">¿Qué es lo que más te frena?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {OBJECION.map(([v, t]) => (
              <button
                key={v}
                type="button"
                className={chip(objecion === v)}
                onClick={() => {
                  setObjecion(v);
                  track("post_reserve_objection", { product, answer: v, intent: intencion });
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
