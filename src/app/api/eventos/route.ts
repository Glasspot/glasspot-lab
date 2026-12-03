/**
 * POST /api/eventos — recibe lotes de eventos del navegador y los guarda.
 * Nunca recibe datos personales (ver regla en src/lib/analytics.ts).
 */

import { NextResponse } from "next/server";
import { EVENT_NAMES } from "@/lib/analytics";
import { contextoVisitante, dbInsert } from "@/lib/server/db";
import { capiActiva, enviarEventosMeta, type EventoMeta } from "@/lib/server/metaCapi";
import { META_EVENTOS } from "@/lib/metaPixel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOMBRES = new Set<string>(EVENT_NAMES);
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const MAX_BYTES = 64 * 1024;

const texto = (v: unknown, max = 120) => (typeof v === "string" && v ? v.slice(0, max) : null);

function limpiarProps(p: unknown): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!p || typeof p !== "object") return out;
  for (const [k, v] of Object.entries(p as Record<string, unknown>).slice(0, 20)) {
    if (typeof v === "string") out[k.slice(0, 40)] = v.slice(0, 200);
    else if (typeof v === "number" && Number.isFinite(v)) out[k.slice(0, 40)] = v;
    else if (typeof v === "boolean") out[k.slice(0, 40)] = v;
  }
  return out;
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ ok: false }, { status: 413 });
  let data: { eventos?: unknown; meta?: unknown };
  try {
    data = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!Array.isArray(data.eventos)) return NextResponse.json({ ok: false }, { status: 400 });

  const { dispositivo, pais } = contextoVisitante(req);
  const filas = data.eventos.slice(0, 50).flatMap((e: unknown) => {
    if (!e || typeof e !== "object") return [];
    const ev = e as Record<string, unknown>;
    const nombre = String(ev.name ?? "");
    const sesion = texto(ev.sessionId, 64);
    if (!NOMBRES.has(nombre) || !sesion) return [];
    const props = limpiarProps(ev.props);
    const campaign = (ev.campaign && typeof ev.campaign === "object" ? ev.campaign : {}) as Record<string, unknown>;
    return [
      {
        sesion,
        nombre,
        producto: typeof props.product === "string" ? props.product : null,
        props,
        ...Object.fromEntries(UTM.map((k) => [k, texto(campaign[k], 100)])),
        dispositivo,
        pais,
        origen: "web",
      },
    ];
  });

  if (filas.length) await dbInsert("eventos", filas);

  // API de conversiones de Meta: PageView, ViewContent, InitiateCheckout.
  // El Lead lo envía /api/contacto (con el contacto en hash), no esta ruta.
  if (capiActiva()) {
    const meta = (data.meta && typeof data.meta === "object" ? data.meta : {}) as Record<string, unknown>;
    const paraMeta: EventoMeta[] = data.eventos.slice(0, 50).flatMap((e: unknown) => {
      if (!e || typeof e !== "object") return [];
      const ev = e as Record<string, unknown>;
      const nombre = ev.name === "page_view" ? "PageView" : META_EVENTOS[String(ev.name)];
      const id = texto(ev.id, 64);
      if (!nombre || nombre === "Lead" || !id) return [];
      const props = limpiarProps(ev.props);
      const ts = Date.parse(String(ev.timestamp ?? ""));
      return [
        {
          event_name: nombre,
          event_id: id,
          event_time: Number.isFinite(ts) ? Math.floor(ts / 1000) : undefined,
          event_source_url: texto(meta.url, 500),
          fbp: texto(meta.fbp, 200),
          fbc: texto(meta.fbc, 500),
          custom_data: {
            content_ids: typeof props.product === "string" ? [props.product] : undefined,
            value: typeof props.price === "number" ? props.price : undefined,
            currency: typeof props.price === "number" ? "ARS" : undefined,
          },
        },
      ];
    });
    await enviarEventosMeta(req, paraMeta);
  }
  return NextResponse.json({ ok: true, guardados: filas.length });
}
