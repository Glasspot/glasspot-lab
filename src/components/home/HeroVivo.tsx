"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

/**
 * "Del boceto a tu ventana": la tarjeta del boceto se "revela" en escenas de uso,
 * con anotaciones técnicas (trazo fino) que señalan dónde va y cómo se sujeta.
 * Coordenadas de las anotaciones en un lienzo 100 × 125 (proporción 4:5).
 */

type Nota = { x: number; y: number; texto: string; ly: number };
type Escena = { src: string; alt: string; pie: string; notas: Nota[] };

const E = "/productos/escritorio/escenas/";
const ESCENAS: Escena[] = [
  {
    src: E + "de-pie.jpg",
    alt: "Persona trabajando de pie con su notebook sobre un escritorio fijado al vidrio de una puerta ventana",
    pie: "Trabajá un rato de pie, junto a la luz.",
    notas: [
      { x: 82, y: 51, texto: "A la altura que elijas. Y la cambiás cuando quieras.", ly: 32 },
      { x: 88, y: 58.5, texto: "Ventosas al vidrio. Cero agujeros.", ly: 76 },
    ],
  },
  {
    src: E + "videollamada.jpg",
    alt: "Persona en una videollamada, de pie, con la notebook sobre el escritorio de ventana",
    pie: "Cambiás de postura sin cortar la llamada.",
    notas: [{ x: 88, y: 49.5, texto: "Podés tener tus reuniones de pie", ly: 30 }],
  },
  {
    src: E + "vista.jpg",
    alt: "Persona trabajando de pie frente a una puerta ventana con vista a un jardín",
    pie: "Con la vista que ya tenés.",
    notas: [{ x: 62, y: 57, texto: "Tu oficina, con vista", ly: 38 }],
  },
  {
    src: E + "cafe.jpg",
    alt: "Persona de pie con un café junto al escritorio de ventana con su notebook",
    pie: "Queda instalado. Lo usás cuando querés.",
    notas: [{ x: 70, y: 46.5, texto: "Lo desplegás y arrancás", ly: 28 }],
  },
  {
    src: E + "plegado.jpg",
    alt: "Escritorio plegado contra el vidrio mientras una persona baja la cortina",
    pie: "¿Terminaste? Lo plegás y cerrás la cortina.",
    notas: [
      { x: 39, y: 45, texto: "La cortina baja como siempre", ly: 24 },
      { x: 28, y: 81, texto: "Plegado, ni se nota", ly: 104 },
    ],
  },
  {
    src: E + "desayuno.jpg",
    alt: "Persona desayunando sentada junto a la ventana sobre el escritorio",
    pie: "Y a la mañana, desayuno con vista.",
    notas: [{ x: 62, y: 75, texto: "Mesa extra, para lo que se te ocurra", ly: 56 }],
  },
];

const T_BOCETO = 2600;
const T_ESCENA = 5000;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function HeroVivo() {
  // -1 = boceto; 0..n-1 = escenas
  const [i, setI] = useState(-1);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const [tick, setTick] = useState(0);
  const visible = useRef(true);
  const caja = useRef<HTMLDivElement>(null);
  const tocado = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAuto(false);
      setI(0);
    }
    const obs = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
    if (caja.current) obs.observe(caja.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(
      () => {
        if (!visible.current || document.hidden) {
          setTick((x) => x + 1); // fuera de pantalla: espera y vuelve a intentar
          return;
        }
        ir((i + 1) % ESCENAS.length);
      },
      i === -1 ? T_BOCETO : T_ESCENA,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, auto, tick]);

  function ir(n: number) {
    setAnterior(i);
    setI(n);
  }

  function elegir(n: number) {
    setAuto(false);
    if (!tocado.current) {
      tocado.current = true;
      track("section_viewed", { product: "escritorio", section: "hero-escenas-tocado" });
    }
    if (n !== i) ir(n);
  }

  const actual = i >= 0 ? ESCENAS[i] : null;

  return (
    <div className="aparecer">
      <div
        ref={caja}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-gris-1 cuadricula"
        onClick={() => elegir(i < 0 ? 0 : (i + 1) % ESCENAS.length)}
        role="group"
        aria-roledescription="presentación"
        aria-label="El escritorio de ventana en uso"
      >
        {/* Boceto */}
        <div className="absolute inset-0 flex items-center justify-center p-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/productos/escritorio/boceto-linea.png" alt="Boceto del escritorio de ventana con sus ventosas" className="w-full" />
        </div>

        {/* Escenas */}
        {ESCENAS.map((e, n) => {
          const activa = n === i;
          const previa = n === anterior && !activa;
          return (
            <div
              key={e.src}
              className="absolute inset-0"
              style={{
                clipPath: activa || previa ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
                transition: activa ? "clip-path 900ms cubic-bezier(.7,0,.2,1)" : "none",
                zIndex: activa ? 3 : previa ? 2 : 1,
              }}
              aria-hidden={!activa}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={e.src}
                alt={e.alt}
                loading={n === 0 ? "eager" : "lazy"}
                className="h-full w-full object-cover"
              />
              {activa && (
                <svg key={`n${i}`} viewBox="0 0 100 125" className="absolute inset-0 h-full w-full" aria-hidden>
                  {e.notas.map((nt, k) => {
                    const lx = clamp(nt.x, 32, 68);
                    const arriba = nt.ly < nt.y;
                    return (
                      <g key={k} className="nota" style={{ animationDelay: `${700 + k * 350}ms` }}>
                        <line
                          x1={nt.x}
                          y1={nt.y}
                          x2={lx}
                          y2={nt.ly + (arriba ? 5.5 : -5.5)}
                          stroke="#fff"
                          strokeWidth="0.45"
                          pathLength={1}
                          className="nota-linea"
                        />
                        <circle cx={nt.x} cy={nt.y} r="1.5" fill="none" stroke="#fff" strokeWidth="0.5" />
                        <circle cx={nt.x} cy={nt.y} r="0.55" fill="#fff" />
                      </g>
                    );
                  })}
                </svg>
              )}
              {activa &&
                e.notas.map((nt, k) => (
                  <span
                    key={`${i}-${k}`}
                    className="nota absolute w-max max-w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-papel/95 px-3 py-1.5 text-center text-[12px] font-medium leading-snug text-tinta shadow-md shadow-black/10"
                    style={{ left: `${clamp(nt.x, 32, 68)}%`, top: `${(nt.ly / 125) * 100}%`, animationDelay: `${900 + k * 350}ms` }}
                  >
                    {nt.texto}
                  </span>
                ))}
            </div>
          );
        })}

        {/* línea de "escaneo" que acompaña el revelado */}
        {i >= 0 && auto && <span key={`s${i}`} aria-hidden className="escaneo absolute inset-y-0 z-[4] w-px bg-white/90" />}

        {i >= 0 && (
          <span className="absolute left-3 top-3 z-[5] rounded-full bg-papel/90 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-gris-4">
            Imagen ilustrativa
          </span>
        )}
      </div>

      {/* Pie: progreso + texto */}
      <div className="mt-4 flex gap-1.5" role="tablist" aria-label="Escenas">
        {ESCENAS.map((e, n) => (
          <button
            key={e.src}
            type="button"
            role="tab"
            aria-selected={n === i}
            aria-label={e.pie}
            onClick={() => elegir(n)}
            className="relative h-6 flex-1"
          >
            <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-gris-1">
              <span
                key={`${n}-${i}-${auto}`}
                className={`block h-full bg-tinta ${n < i ? "w-full" : n === i && auto ? "progreso" : n === i ? "w-full" : "w-0"}`}
                style={n === i && auto ? { animationDuration: `${T_ESCENA}ms` } : undefined}
              />
            </span>
          </button>
        ))}
      </div>
      <p key={i} className="aparecer mt-2 min-h-[1.5em] text-[15px] text-gris-4" aria-live="polite">
        {actual ? actual.pie : "Se fija al vidrio con ventosas. Sin perforar."}
      </p>
    </div>
  );
}
