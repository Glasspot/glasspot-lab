/** GET /api/cupo?producto=escritorio — cuántos lugares de preventa quedan (dato real, sin datos personales). */

import { NextResponse } from "next/server";
import { getProduct } from "@/content/products";
import { dbConfigurada } from "@/lib/server/db";
import { contarReservas } from "@/lib/server/preventa";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("producto") || "";
  const product = getProduct(slug);
  if (!product?.preventa || !dbConfigurada()) return NextResponse.json({ activa: false });
  try {
    const reservas = await contarReservas(slug);
    const { cupo } = product.preventa;
    return NextResponse.json(
      { activa: reservas < cupo, cupo, reservas, quedan: Math.max(0, cupo - reservas) },
      { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60" } },
    );
  } catch {
    // Si no se puede contar, se muestra la preventa (el servidor decide el precio final al reservar).
    return NextResponse.json({ activa: true, cupo: product.preventa.cupo, reservas: null, quedan: null });
  }
}
