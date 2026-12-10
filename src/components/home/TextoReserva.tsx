"use client";

import { formatPrice, getProduct, type Product } from "@/content/products";
import { usePreventa } from "@/lib/preventa";

/** Texto del botón de reserva del inicio: con el precio explícito, para que quien reserve ya lo conozca. */
export function TextoReserva() {
  const product = getProduct("escritorio") as Product;
  const pv = usePreventa(product, product.precios[0]);
  return <>{pv.activa ? `Reservá gratis a ${formatPrice(pv.precio, product.moneda)}` : "Reservá gratis tu precio"}</>;
}
