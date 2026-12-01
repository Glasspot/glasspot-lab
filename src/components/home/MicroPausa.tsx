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

/** Micropausa guiada de 30 segundos. Cerrada es solo un link; se abre si la tocás. */
export function MicroPausa() {
  const [estado, setEstado] = useState<"cerrada" | "corriendo" | "fin">("cerrada");
  const [seg, setSeg] = useState(0);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (t.current) clearInterval(t.current);
    },
    [],
  );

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

  if (estado === "cerrada") {
    return (
      <button type="button" onClick={empezar} className="text-[15px] text-tinta underline underline-offset-4 decoration-gris-2 hover:decoration-tinta">
        ¿Probamos una pausa de 30 segundos? →
      </button>
    );
  }

  const paso = [...PASOS].reverse().find((p) => seg >= p.desde)!;
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-5 rounded-2xl border border-gris-1 bg-white/70 p-4" aria-live="polite">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 60 60" className="h-16 w-16 -rotate-90">
          <circle cx="30" cy="30" r={r} fill="none" stroke="#e4e3dc" strokeWidth="2.5" />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke="#171717"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - seg / DURACION)}
            style={{ transition: "stroke-dashoffset 1s linear" }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-light tabular-nums">
          {estado === "fin" ? "✓" : DURACION - seg}
        </span>
      </div>
      <p key={paso.texto + estado} className="frase-espera text-lg font-light leading-snug">
        {estado === "fin" ? "Listo. Así de chico es el cambio." : paso.texto}
      </p>
    </div>
  );
}
