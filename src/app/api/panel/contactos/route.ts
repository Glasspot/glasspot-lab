/** GET /api/panel/contactos — descarga los contactos en CSV (requiere sesión del panel). */

import { dbSelect } from "@/lib/server/db";
import { sesionValida } from "@/lib/server/panelAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNAS = [
  "creado", "tipo", "producto", "nombre", "email", "telefono", "numero_reserva", "precio", "precio_lista", "tamano", "recorrido", "uso_experiencia",
  "consentimiento_promociones", "utm_source", "utm_campaign", "utm_content", "dispositivo", "pais",
];

function celda(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  // evita que Excel interprete fórmulas
  const seguro = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
}

export async function GET() {
  if (!(await sesionValida())) return new Response("No autorizado", { status: 401 });
  const filas = await dbSelect<Record<string, unknown>>("contactos", `select=${COLUMNAS.join(",")}&order=creado.desc`);
  const csv = [COLUMNAS.join(","), ...filas.map((f) => COLUMNAS.map((c) => celda(f[c])).join(","))].join("\n");
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="glasspot-contactos-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
