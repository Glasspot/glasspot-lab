"use client";

import { getProduct, type Product } from "@/content/products";
import { usePreventa } from "@/lib/preventa";

/** Texto del botón de reserva del inicio: menciona el descuento mientras dure la preventa. */
export function TextoReserva() {
  const product = getProduct("escritorio") as Product;
  const pv = usePreventa(product, product.precios[0]);
  return <>{pv.activa ? `Reservá con ${pv.descuento}% menos` : "Reservá tu precio"}</>;
}
