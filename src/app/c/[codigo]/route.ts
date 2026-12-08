/**
 * Link corto para compartir: glasspot.com.ar/c/<código>
 * Redirige al inicio (arriba de todo) con los utm de recomendación (compartir); el código de quien compartió
 * viaja en utm_term, así el panel arma la tabla de recomendaciones.
 */

import { NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const ref = /^[a-z0-9]{4,12}$/.test(codigo) ? codigo : "desconocido";
  const destino = new URL("/", req.url);
  destino.searchParams.set("utm_source", "compartido");
  destino.searchParams.set("utm_medium", "usuario");
  destino.searchParams.set("utm_campaign", "compartir");
  destino.searchParams.set("utm_content", "escritorio");
  destino.searchParams.set("utm_term", ref);
  destino.hash = "";
  return NextResponse.redirect(destino, 302);
}
