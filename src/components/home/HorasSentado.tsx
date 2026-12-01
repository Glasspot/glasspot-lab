"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

const DIAS_HABILES = 220; // aproximación de días laborables por año
const fmt = (n: number) => Math.round(n).toLocaleString("es-AR");

/** "¿Cuántas horas pasás sentado por día?" — devuelve el dato propio de la persona. */
export function HorasSentado() {
  const [horas, setHoras] = useState(8);
  const tocado = useRef(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!tocado.current) return;
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => track("sitting_hours_set", { product: "escritorio", hours: horas }), 1200);
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, [horas]);

  const anuales = horas * DIAS_HABILES;
  const dePie = (horas * 10 * DIAS_HABILES) / 60;

  return (
    <div className="rounded-3xl border border-gris-1 cuadricula p-6 sm:p-10">
      <label htmlFor="horas" className="block text-lg sm:text-2xl font-light tracking-tight">
        ¿Cuántas horas por día trabajás sentado?
      </label>
      <div className="mt-6 flex items-baseline gap-3">
        <span className="text-6xl sm:text-7xl font-light tabular-nums leading-none">{horas}</span>
        <span className="text-gris-3">{horas === 1 ? "hora" : "horas"}</span>
      </div>
      <input
        id="horas"
        type="range"
        min={1}
        max={14}
        step={1}
        value={horas}
        onChange={(e) => {
          tocado.current = true;
          setHoras(Number(e.target.value));
        }}
        className="rango mt-6 w-full"
        aria-valuetext={`${horas} horas`}
      />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 border-t border-gris-2 pt-6">
        <p className="text-[15px] leading-relaxed text-gris-4">
          Son unas <strong className="text-2xl font-light text-tinta tabular-nums">{fmt(anuales)}</strong> horas por año
          en una silla, solo de trabajo.
        </p>
        <p className="text-[15px] leading-relaxed text-gris-4">
          Si te levantaras <strong className="text-tinta">10 minutos por cada hora</strong>, sumarías{" "}
          <strong className="text-2xl font-light text-tinta tabular-nums">{fmt(dePie)}</strong> horas de pie al año.
        </p>
      </div>
      <p className="mt-5 text-xs text-gris-3">Cálculo aproximado sobre {DIAS_HABILES} días laborables por año.</p>
    </div>
  );
}
