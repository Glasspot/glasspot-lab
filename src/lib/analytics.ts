/**
 * Registro de eventos del recorrido.
 *
 * Los eventos se acumulan unos segundos y se envían juntos a /api/eventos, que
 * los guarda en la base de datos. Al salir de la página se envían con
 * sendBeacon para no perder los últimos. También quedan en
 * window.__glasspotEvents para revisarlos desde la consola.
 *
 * REGLA: nunca incluir email, teléfono ni otros datos personales en los eventos.
 */

import { META_EVENTOS, cookiesMeta, nuevoIdEvento, pixelEvento } from "@/lib/metaPixel";

export const EVENT_NAMES = [
  "page_view",
  "product_selected",
  "camera_opened",
  "photo_captured",
  "photo_submitted",
  "image_generation_started",
  "image_generation_completed",
  "image_generation_failed",
  "perception_question_answered",
  "contact_form_started",
  "contact_submitted",
  "subscription_consent_given",
  "usage_slide_viewed",
  "usage_in_my_space_requested",
  "usage_generation_completed",
  "usage_generation_failed",
  "price_viewed",
  "reserve_clicked",
  "reserve_declined",
  "waitlist_opened",
  "model3d_viewed",
  "experience_started",
  "price_direct_clicked",
  "reservation_form_opened",
  "reservation_submitted",
  "other_solutions_clicked",
  "result_shared",
  "ar_opened",
  "ar_status",
  "section_viewed",
  "sitting_hours_set",
  "micro_pause_started",
  "micro_pause_completed",
  "faq_opened",
  "evidence_source_clicked",
  "post_reserve_intent",
  "post_reserve_objection",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

type EventProps = Record<string, string | number | boolean | undefined>;

export type TrackedEvent = {
  id: string;
  name: EventName;
  sessionId: string;
  timestamp: string;
  campaign: Record<string, string>;
  props: EventProps;
};

const SESSION_KEY = "glasspot_session_id";
const CAMPAIGN_KEY = "glasspot_campaign";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

let memorySessionId: string | null = null;
let memoryCampaign: Record<string, string> | null = null;

function safeGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Algunos navegadores internos bloquean sessionStorage: seguimos en memoria.
  }
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function getSessionId(): string {
  if (memorySessionId) return memorySessionId;
  const stored = safeGet(SESSION_KEY);
  memorySessionId = stored ?? newId();
  if (!stored) safeSet(SESSION_KEY, memorySessionId);
  return memorySessionId;
}

/**
 * Código corto y estable de quien comparte (6 caracteres, derivado de la sesión).
 * Va en el link corto (glasspot.com.ar/c/<código>) y en el evento de compartir,
 * así el panel sabe quién trajo a quién sin guardar datos personales en el link.
 */
export function getCodigoRef(): string {
  const s = getSessionId();
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36).padStart(6, "0").slice(-6);
}

/** Guarda los parámetros UTM de la primera página visitada en la sesión. */
export function getCampaign(): Record<string, string> {
  if (memoryCampaign) return memoryCampaign;
  const stored = safeGet(CAMPAIGN_KEY);
  if (stored) {
    try {
      memoryCampaign = JSON.parse(stored) as Record<string, string>;
      return memoryCampaign;
    } catch {
      // continúa y vuelve a leer la URL
    }
  }
  const params = new URLSearchParams(window.location.search);
  const campaign: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value) campaign[key] = value.slice(0, 100);
  }
  memoryCampaign = campaign;
  safeSet(CAMPAIGN_KEY, JSON.stringify(campaign));
  return campaign;
}

declare global {
  interface Window {
    __glasspotEvents?: TrackedEvent[];
  }
}

export function track(name: EventName, props: EventProps = {}, opciones: { metaEventId?: string } = {}) {
  if (typeof window === "undefined") return;
  const event: TrackedEvent = {
    id: opciones.metaEventId ?? nuevoIdEvento(),
    name,
    sessionId: getSessionId(),
    timestamp: new Date().toISOString(),
    campaign: getCampaign(),
    props,
  };
  window.__glasspotEvents = window.__glasspotEvents ?? [];
  window.__glasspotEvents.push(event);
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.info(`[Glasspot Lab · evento] ${name}`, event);
  }
  // Píxel de Meta (solo si está configurado). Mismo id que usa el servidor.
  const metaNombre = name === "page_view" ? "PageView" : META_EVENTOS[name];
  if (metaNombre) {
    const datos: Record<string, unknown> = {};
    if (typeof props.product === "string") datos.content_ids = [props.product];
    if (typeof props.price === "number") {
      datos.value = props.price;
      datos.currency = "ARS";
    }
    if (props.variant !== undefined) datos.price_variant = props.variant;
    pixelEvento(metaNombre, datos, event.id);
  }
  cola.push(event);
  instalarEnvioAlSalir();
  if (cola.length >= 20) enviar();
  else if (!temporizador) temporizador = setTimeout(enviar, 2500);
}

const ENDPOINT = "/api/eventos";
let cola: TrackedEvent[] = [];
let temporizador: ReturnType<typeof setTimeout> | null = null;
let alSalirInstalado = false;

function enviar(alSalir = false) {
  if (temporizador) {
    clearTimeout(temporizador);
    temporizador = null;
  }
  if (!cola.length) return;
  const lote = cola.splice(0, 50);
  const body = JSON.stringify({ eventos: lote, meta: { ...cookiesMeta(), url: window.location.href.slice(0, 500) } });
  try {
    if (alSalir && navigator.sendBeacon) {
      navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" }));
    } else {
      fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    // la medición nunca debe romper la experiencia
  }
  if (cola.length) enviar(alSalir);
}

function instalarEnvioAlSalir() {
  if (alSalirInstalado) return;
  alSalirInstalado = true;
  const salir = () => enviar(true);
  window.addEventListener("pagehide", salir);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") salir();
  });
}
