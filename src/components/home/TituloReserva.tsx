"use client";

import { getProduct, type Product } from "@/content/products";
import { usePreventa } from "@/lib/preventa";

/** Encabezado de la sección de reserva: cambia solo si se completa el cupo de preventa. */
export function TituloReserva() {
  const product = getProduct("escritorio") as Product;
  const pv = usePreventa(product, product.precios[0]);
  return (
    <>
      <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">{pv.activa ? "Preventa" : "Sumate al Lab"}</p>
      <h2 className="mt-3 text-[28px] leading-[1.12] sm:text-[44px] font-light tracking-tight">
        {pv.activa ? `Sé de los primeros ${pv.cupoTotal}.` : "Si te sirve, contanos."}
      </h2>
    </>
  );
}
