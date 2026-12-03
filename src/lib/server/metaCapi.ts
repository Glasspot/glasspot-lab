/**
 * API de conversiones de Meta (servidor).
 *
 * Se activa solo si existen en Vercel:
 *   NEXT_PUBLIC_META_PIXEL_ID   id del píxel / conjunto de datos
 *   META_CAPI_TOKEN             token de acceso de la API de conversiones (secreto)
 * Opcionales:
 *   META_TEST_EVENT_CODE        código de "Probar eventos" del Administrador de eventos
 *   META_API_VERSION            versión de la Graph API (por defecto v24.0)
 *
 * Email y teléfono se envían SOLO como hash SHA-256 (así lo exige Meta) y
 * nunca se registran en logs.
 */

import "server-only";
import { createHash } from "node:crypto";

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
const TOKEN = process.env.META_CAPI_TOKEN || "";
const TEST_CODE = process.env.META_TEST_EVENT_CODE || "";
const VERSION = process.env.META_API_VERSION || "v24.0";

export function capiActiva(): boolean {
  return !!PIXEL_ID && !!TOKEN;
}

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

export type EventoMeta = {
  event_name: string;
  event_id: string;
  event_time?: number;
  event_source_url?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  email?: string | null;
  telefono?: string | null;
  custom_data?: Record<string, unknown>;
};

/** Normaliza un teléfono argentino a solo dígitos con código de país. */
function normalizarTelefono(t: string): string {
  let d = t.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (!d.startsWith("54")) d = "54" + d.replace(/^0/, "");
  return d;
}

export async function enviarEventosMeta(req: Request, eventos: EventoMeta[]): Promise<void> {
  if (!capiActiva() || !eventos.length) return;
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || undefined;
  const ua = req.headers.get("user-agent") || undefined;
  const pais = req.headers.get("x-vercel-ip-country");

  const data = eventos.map((e) => {
    const user_data: Record<string, unknown> = { client_ip_address: ip, client_user_agent: ua };
    if (e.fbp) user_data.fbp = e.fbp;
    if (e.fbc) user_data.fbc = e.fbc;
    if (e.email) user_data.em = [sha(e.email.trim().toLowerCase())];
    if (e.telefono) user_data.ph = [sha(normalizarTelefono(e.telefono))];
    if (pais) user_data.country = [sha(pais.toLowerCase())];
    return {
      event_name: e.event_name,
      event_time: e.event_time ?? Math.floor(Date.now() / 1000),
      event_id: e.event_id,
      action_source: "website",
      event_source_url: e.event_source_url || undefined,
      user_data,
      custom_data: e.custom_data,
    };
  });

  try {
    const res = await fetch(`https://graph.facebook.com/${VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(TOKEN)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data, ...(TEST_CODE ? { test_event_code: TEST_CODE } : {}) }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) console.error("[meta-capi] respuesta", res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    console.error("[meta-capi] no se pudo enviar", (err as Error).name);
  }
}
