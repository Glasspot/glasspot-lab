import { NextResponse } from "next/server";
import { claveCorrecta, COOKIE_PANEL, DURACION_SESION, firmaSesion } from "@/lib/server/panelAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Freno simple contra intentos repetidos: 8 por IP cada 15 minutos.
const intentos = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const ahora = Date.now();
  const lista = (intentos.get(ip) ?? []).filter((t) => ahora - t < 15 * 60_000);
  const destino = new URL("/panel", req.url);
  if (lista.length >= 8) {
    destino.searchParams.set("error", "espera");
    return NextResponse.redirect(destino, 303);
  }
  const form = await req.formData().catch(() => null);
  const clave = String(form?.get("clave") ?? "");
  if (!claveCorrecta(clave)) {
    lista.push(ahora);
    intentos.set(ip, lista);
    destino.searchParams.set("error", "clave");
    return NextResponse.redirect(destino, 303);
  }
  intentos.delete(ip);
  const res = NextResponse.redirect(destino, 303);
  res.cookies.set(COOKIE_PANEL, firmaSesion(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION,
  });
  return res;
}
