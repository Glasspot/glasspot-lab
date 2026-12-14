/**
 * Píxel de Meta (navegador).
 *
 * Solo se activa si existe NEXT_PUBLIC_META_PIXEL_ID (variable de Vercel).
 * Sin esa variable, nada de esto carga: la web funciona igual que antes.
 *
 * Cada evento lleva un eventID; el servidor manda el mismo evento por la
 * API de conversiones con el MISMO id, y Meta descarta el duplicado.
 */

export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

/** Eventos de la web que se informan a Meta, con su nombre estándar. */
export const META_EVENTOS: Partial<Record<string, string>> = {
  price_viewed: "ViewContent",
  reservation_form_opened: "InitiateCheckout",
  reservation_submitted: "Lead",
};

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let iniciado = false;

export function nuevoIdEvento(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/** Carga fbevents.js (snippet oficial de Meta, reescrito) e inicializa el píxel. */
export function iniciarPixel() {
  if (!PIXEL_ID || typeof window === "undefined" || iniciado) return;
  iniciado = true;
  if (!window.fbq) {
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) (fbq.callMethod as (...a: unknown[]) => void)(...args);
      else fbq.queue!.push(args);
    } as Fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
  }
  window.fbq!("init", PIXEL_ID);
}

export function pixelEvento(nombre: string, datos: Record<string, unknown>, eventId: string) {
  if (!PIXEL_ID || typeof window === "undefined") return;
  iniciarPixel();
  try {
    window.fbq!("track", nombre, datos, { eventID: eventId });
  } catch {
    // la medición nunca debe romper la experiencia
  }
}

/** Cookies propias del píxel (_fbp, _fbc): identificadores seudónimos para la API de conversiones. */
export function cookiesMeta(): { fbp?: string; fbc?: string } {
  if (!PIXEL_ID || typeof document === "undefined") return {};
  const leer = (n: string) => document.cookie.match(new RegExp(`(?:^|; )${n}=([^;]+)`))?.[1];
  let fbc = leer("_fbc");
  if (!fbc) {
    // Si llegó desde un anuncio con ?fbclid= y la cookie aún no existe, se arma igual (formato de Meta).
    const fbclid = new URLSearchParams(window.location.search).get("fbclid");
    if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
  }
  return { fbp: leer("_fbp"), fbc };
}
