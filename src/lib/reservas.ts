import type { Recorrido } from "@/lib/journey";
import { getCampaign, getSessionId, track } from "@/lib/analytics";
import { cookiesMeta, nuevoIdEvento } from "@/lib/metaPixel";

/**
 * Registro de una reserva gratuita del precio de lanzamiento.
 * NO es una venta: es un registro calificado (vio el precio, manifestó interés
 * en comprar a ese precio y dejó un contacto válido).
 *
 * `registrarReserva` envía el registro a /api/contacto, que lo guarda en la base
 * de datos. El evento de analítica se registra aparte y SIN datos personales.
 */
export type ReservaRegistro = {
  producto: string;
  precio: number;
  moneda: string;
  variantePrecio: number;
  recorrido: Recorrido;
  usoExperiencia: boolean;
  nombre?: string;
  email?: string;
  telefono?: string;
  consentimientoProducto: boolean;
  consentimientoPromociones: boolean;
  /** Validación de tamaños (10/12/2026): "actual" | "mas_grande" | sin responder */
  tamano?: "actual" | "mas_grande";
  versionConsentimiento: string;
  fecha: string; // ISO
  origen: Record<string, string>; // UTM de la campaña, si los hay
  sesion: string;
};

export const CONSENT_VERSION_RESERVA = "2026-12-08"; // textos de las casillas reformulados

export function armarRegistro(
  datos: Omit<ReservaRegistro, "fecha" | "origen" | "sesion" | "versionConsentimiento">,
): ReservaRegistro {
  return {
    ...datos,
    versionConsentimiento: CONSENT_VERSION_RESERVA,
    fecha: new Date().toISOString(),
    origen: getCampaign(),
    sesion: getSessionId(),
  };
}

/** Envía un contacto a /api/contacto. Devuelve true si quedó guardado. */
export async function enviarContacto(datos: Record<string, unknown>): Promise<boolean> {
  for (let intento = 0; intento < 2; intento++) {
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      if (res.ok) return true;
      if (res.status < 500) return false;
    } catch {
      // reintenta una vez
    }
  }
  return false;
}

/** Lo que devuelve el servidor al guardar una reserva (número y precio de preventa). */
export type ResultadoReserva = {
  numero: number | null;
  precio: number | null;
  enCupo: boolean;
  cupo: number | null;
  repetida?: boolean;
};

async function enviarReserva(datos: Record<string, unknown>): Promise<ResultadoReserva | null> {
  for (let intento = 0; intento < 2; intento++) {
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      if (res.ok) {
        const j = (await res.json().catch(() => ({}))) as Partial<ResultadoReserva>;
        return { numero: j.numero ?? null, precio: j.precio ?? null, enCupo: !!j.enCupo, cupo: j.cupo ?? null, repetida: j.repetida };
      }
      if (res.status < 500) return null;
    } catch {
      // reintenta una vez
    }
  }
  return null;
}

/** Guarda la reserva. Devuelve null si no se pudo guardar. */
export async function registrarReserva(r: ReservaRegistro): Promise<ResultadoReserva | null> {
  // Mismo id para el Lead del píxel (navegador) y el de la API de conversiones (servidor).
  const metaEventId = nuevoIdEvento();
  const resultado = await enviarReserva({
    tipo: "reserva",
    ...r,
    meta: { eventId: metaEventId, ...cookiesMeta(), url: window.location.href.slice(0, 500) },
  });
  if (!resultado) return null;
  if (resultado.repetida) return resultado;
  track("reservation_submitted", {
    product: r.producto,
    price: resultado.precio ?? r.precio,
    list_price: r.precio,
    presale: resultado.enCupo,
    variant: r.variantePrecio,
    path: r.recorrido,
    used_experience: r.usoExperiencia,
    has_email: !!r.email,
    has_phone: !!r.telefono,
    has_name: !!r.nombre,
    promo_consent: r.consentimientoPromociones,
    consent_version: r.versionConsentimiento,
  }, { metaEventId });
  return resultado;
}
