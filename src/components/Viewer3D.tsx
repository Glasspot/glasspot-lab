"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { copy } from "@/content/copy";

/* eslint-disable @typescript-eslint/no-namespace */
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}

type Mat = {
  pbrMetallicRoughness: {
    baseColorFactor: number[];
    roughnessFactor: number;
    setBaseColorFactor: (c: number[]) => void;
    setRoughnessFactor: (r: number) => void;
  };
};

/**
 * Colores más vivos para la realidad aumentada en iPhone: más saturación, un
 * poco menos de luminosidad y superficies más mate. Devuelve una función que
 * deja los materiales como estaban.
 */
function colorParaAR(el: HTMLElement): (() => void) | null {
  const mats = (el as HTMLElement & { model?: { materials: Mat[] } }).model?.materials;
  if (!mats?.length) return null;
  const originales = mats.map((m) => ({
    color: [...m.pbrMetallicRoughness.baseColorFactor],
    rugosidad: m.pbrMetallicRoughness.roughnessFactor,
  }));
  for (const m of mats) {
    const [r, g, b, a] = m.pbrMetallicRoughness.baseColorFactor;
    const gris = (r + g + b) / 3;
    const sat = 1.35; // saturación
    const luz = 0.72; // luminosidad (los colores están en espacio lineal)
    const ajustar = (c: number) => Math.min(1, Math.max(0, (gris + (c - gris) * sat) * luz));
    m.pbrMetallicRoughness.setBaseColorFactor([ajustar(r), ajustar(g), ajustar(b), a]);
    m.pbrMetallicRoughness.setRoughnessFactor(Math.min(1, m.pbrMetallicRoughness.roughnessFactor + 0.25));
  }
  return () =>
    mats.forEach((m, i) => {
      m.pbrMetallicRoughness.setBaseColorFactor(originales[i].color);
      m.pbrMetallicRoughness.setRoughnessFactor(originales[i].rugosidad);
    });
}

/** Visor 3D del producto (Google model-viewer). Se carga solo en el navegador. */
export function Viewer3D({
  src,
  alt,
  product,
  orbita = "215deg 72deg auto",
  ar = false,
}: {
  src: string;
  alt: string;
  product: string;
  orbita?: string;
  /** Realidad aumentada: true = visible; "prueba" = solo con ?ar=1 en la URL. */
  ar?: boolean | "prueba";
}) {
  const [listo, setListo] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const tocado = useRef(false);
  const [arDisponible, setArDisponible] = useState(false);
  const [arAviso, setArAviso] = useState<string | null>(null);

  // ¿Mostramos la opción de realidad aumentada en este dispositivo?
  useEffect(() => {
    if (!listo || !ar) return;
    if (ar === "prueba" && !new URLSearchParams(window.location.search).has("ar")) return;
    const el = ref.current as (HTMLElement & { canActivateAR?: boolean }) | null;
    if (!el) return;
    const ua = navigator.userAgent;
    // Instagram/Facebook en iPhone no pueden abrir la realidad aumentada.
    const internoIos = /Instagram|FBAN|FBAV|FB_IAB/i.test(ua) && /iPhone|iPad|iPod/i.test(ua);
    const revisar = () => setArDisponible(!!el.canActivateAR && !internoIos);
    // model-viewer calcula canActivateAR de forma asíncrona: revisamos varias veces.
    revisar();
    const timers = [300, 1000, 2500, 5000].map((ms) => setTimeout(revisar, ms));
    el.addEventListener("load", revisar);
    const onStatus = (e: Event) => {
      const status = (e as CustomEvent).detail?.status as string;
      track("ar_status", { product, status });
      if (status === "failed") setArAviso(copy.ar.fallo);
    };
    el.addEventListener("ar-status", onStatus);
    return () => {
      timers.forEach(clearTimeout);
      el.removeEventListener("load", revisar);
      el.removeEventListener("ar-status", onStatus);
    };
  }, [listo, ar, product]);

  function abrirAR() {
    const el = ref.current as (HTMLElement & { activateAR?: () => Promise<void> }) | null;
    if (!el?.activateAR) return;
    setArAviso(null);
    track("ar_opened", { product });
    // En iPhone, la realidad aumentada (Quick Look) ilumina mucho más fuerte que
    // el visor y los colores se ven lavados. Solo para esa exportación,
    // reforzamos los colores y quitamos brillo; después se restauran.
    const restaurar = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? colorParaAR(el) : null;
    el.activateAR()
      .catch(() => setArAviso(copy.ar.fallo))
      .finally(() => restaurar?.());
  }

  useEffect(() => {
    import("@google/model-viewer").then(() => setListo(true)).catch(() => setListo(false));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onInteract = () => {
      if (tocado.current) return;
      tocado.current = true;
      track("model3d_viewed", { product });
    };
    el.addEventListener("camera-change", (e: Event) => {
      if ((e as CustomEvent).detail?.source === "user-interaction") onInteract();
    });
  }, [listo, product]);

  return (
    <section className="mt-10" aria-label="Modelo 3D">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-medium">Miralo en 3D</h2>
        <span className="text-xs text-gris-3">Arrastrá para girarlo</span>
      </div>
      <div className="mt-3 rounded-2xl overflow-hidden border border-gris-1 bg-[#f1efea] aspect-[4/3]">
        {listo ? (
          <model-viewer
            ref={ref}
            src={src}
            alt={alt}
            camera-controls=""
            auto-rotate=""
            auto-rotate-delay="1500"
            rotation-per-second="18deg"
            shadow-intensity="1.5"
            shadow-softness="0.45"
            exposure="0.95"
            tone-mapping="aces"
            environment-image="neutral"
            camera-orbit={orbita}
            interaction-prompt="auto"
            touch-action="pan-y"
            {...(ar
              ? // `ar` coincide con una propiedad del elemento: React 19 la asigna como
                // propiedad, así que tiene que ser true (con "" quedaría desactivada).
                { ar: true, "ar-modes": "webxr scene-viewer quick-look", "ar-placement": "wall", "ar-scale": "fixed" }
              : {})}
            style={{ width: "100%", height: "100%", backgroundColor: "transparent" }}
          >
            {/* ocultamos el botón propio de model-viewer: usamos el nuestro, debajo */}
            <span slot="ar-button" style={{ display: "none" }} />
          </model-viewer>
        ) : (
          <div className="h-full w-full flex items-center justify-center text-sm text-gris-3">Cargando modelo 3D…</div>
        )}
      </div>
      {arDisponible && (
        <div className="mt-4 flex flex-col items-center gap-2 text-center">
          <button
            type="button"
            onClick={abrirAR}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-tinta px-6 text-[15px] font-medium text-papel"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M12 8l4 2.2v4.6L12 17l-4-2.2v-4.6z" />
            </svg>
            {copy.ar.boton}
          </button>
          <p className="max-w-xs text-xs text-gris-3 leading-relaxed">{copy.ar.ayuda}</p>
          {arAviso && <p className="max-w-xs text-xs text-red-700">{arAviso}</p>}
        </div>
      )}
    </section>
  );
}
