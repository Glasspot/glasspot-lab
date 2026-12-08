"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { Fuente } from "./Fuente";

const DIAS_HABILES = 220; // aproximación de días laborables por año
const fmt = (n: number) => Math.round(n).toLocaleString("es-AR");

/** "¿Cuántas horas pasás sentado por día?" — devuelve el dato propio de la persona. */
export function HorasSentado() {
  const [horas, setHoras] = useState(8);
  const tocado = useRef(false);
  const [invitar, setInvitar] = useState(true);
  const caja = useRef<HTMLDivElement>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  // La primera vez que se ve, la barra se mueve sola un instante (8 → 11 → 8) para mostrar que es una
  // calculadora. No cuenta como uso, y no corre si la persona prefiere menos movimiento.
  useEffect(() => {
    const el = caja.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        [9, 10, 11, 10, 9, 8].forEach((v, i) =>
          timers.push(setTimeout(() => !tocado.current && setHoras(v), 700 + i * 170)),
        );
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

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
    <div ref={caja} className="rounded-3xl border border-gris-1 cuadricula p-6 sm:p-10">
      <label htmlFor="horas-rango" className="block text-lg sm:text-2xl font-light tracking-tight">
        ¿Cuántas horas por día trabajás sentado?
      </label>
      <div className="mt-6 flex items-baseline gap-3">
        <span className="text-6xl sm:text-7xl font-light tabular-nums leading-none">{horas}</span>
        <span className="text-gris-3">{horas === 1 ? "hora" : "horas"}</span>
        <span
          aria-hidden
          className={`ml-auto self-center text-[13px] text-gris-3 transition-opacity duration-500 ${invitar ? "opacity-100" : "opacity-0"}`}
        >
          ← Mové la barra →
        </span>
      </div>
      <input
        id="horas-rango"
        type="range"
        min={1}
        max={14}
        step={1}
        value={horas}
        onChange={(e) => {
          tocado.current = true;
          setInvitar(false);
          setHoras(Number(e.target.value));
        }}
        onPointerDown={() => setInvitar(false)}
        style={{ "--pct": `${((horas - 1) / 13) * 100}%` } as React.CSSProperties}
        className={`rango mt-6 w-full ${invitar ? "rango-invita" : ""}`}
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
      {/* El dato cambia con las horas de la persona. Tono: "mirá este dato", no alarma; siempre con la salida. */}
      <p className="mt-6 border-l-2 border-tinta pl-4 text-[16px] sm:text-lg leading-snug text-tinta">
        {horas >= 8 ? (
          <>
            <strong className="font-medium">¿Sabías?</strong> {horas === 8 ? "Estás justo en el límite: más" : "Más"} de 8
            horas sentado por día, con poca actividad, es el grupo con más riesgo para la salud en los estudios. La
            buena noticia: <strong className="font-medium">moverte más y cortar la sentada ayuda</strong>.{" "}
          </>
        ) : (
          <>
            <strong className="font-medium">¿Sabías?</strong> No es solo el total: pasar mucho tiempo seguido sentado
            también cuenta. La buena noticia: <strong className="font-medium">cortarlo cada tanto ayuda</strong>.{" "}
          </>
        )}
        <span className="text-[10px] uppercase tracking-[0.14em] text-gris-3">
          {horas >= 8 ? (
            <Fuente id="ekelund" href="https://doi.org/10.1016/S0140-6736(16)30370-1">
              The Lancet, 2016
            </Fuente>
          ) : (
            <Fuente id="diaz" href="https://pubmed.ncbi.nlm.nih.gov/28892811/">
              Annals of Internal Medicine, 2017
            </Fuente>
          )}
        </span>
      </p>
      <p className="mt-5 text-xs text-gris-3">Cálculo aproximado sobre {DIAS_HABILES} días laborables por año.</p>
    </div>
  );
}
