"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

const DURACION = 30;
const PASOS = [
  { desde: 0, texto: "Parate." },
  { desde: 6, texto: "Estirá los brazos hacia arriba." },
  { desde: 14, texto: "Mirá algo lejos. Por la ventana, si podés." },
  { desde: 22, texto: "Respirá hondo. Dos veces." },
];

/** Una micropausa guiada de 30 segundos: valor real, compres o no. */
export function MicroPausa() {
  const [estado, setEstado] = useState<"inicio" | "corriendo" | "fin">("inicio");
  const [seg, setSeg] = useState(0);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (t.current) clearInterval(t.current);
  }, []);

  function empezar() {
    setEstado("corriendo");
    setSeg(0);
    track("micro_pause_started", { product: "escritorio" });
    t.current = setInterval(() => {
      setSeg((s) => {
        if (s + 1 >= DURACION) {
          if (t.current) clearInterval(t.current);
          setEstado("fin");
          track("micro_pause_completed", { product: "escritorio" });
          return DURACION;
        }
        return s + 1;
      });
    }, 1000);
  }

  const paso = [...PASOS].reverse().find((p) => seg >= p.desde)!;
  const r = 52;
  const c = 2 * Math.PI * r;

  return (
    <div className="rounded-3xl bg-tinta text-papel p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90">
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(247,246,243,.18)" strokeWidth="4" />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="#f7f6f3"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - seg / DURACION)}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-3xl font-light tabular-nums">
          {estado === "fin" ? "✓" : DURACION - seg}
        </span>
      </div>
      <div className="text-center sm:text-left" aria-live="polite">
        {estado === "inicio" && (
          <>
            <p className="text-2xl font-light tracking-tight">¿Probamos ahora?</p>
            <p className="mt-2 text-sm text-papel/70">Una micropausa de 30 segundos. Sin comprar nada.</p>
            <button
              type="button"
              onClick={empezar}
              className="mt-5 min-h-12 rounded-full bg-papel px-6 text-[15px] font-medium text-tinta"
            >
              Empezar la pausa
            </button>
          </>
        )}
        {estado === "corriendo" && <p className="text-2xl sm:text-3xl font-light tracking-tight frase-espera" key={paso.texto}>{paso.texto}</p>}
        {estado === "fin" && (
          <>
            <p className="text-2xl font-light tracking-tight">Listo. Eso fue todo.</p>
            <p className="mt-2 text-sm text-papel/70">Así de chico es el cambio. La idea es que te sea fácil repetirlo.</p>
          </>
        )}
      </div>
    </div>
  );
}
