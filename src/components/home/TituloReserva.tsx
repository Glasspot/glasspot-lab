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
      {pv.activa && (
        <p className="mt-4 text-[16px] leading-relaxed text-gris-4">
          Reservá gratis tu lugar: cuando salga al mercado te avisamos y te respetamos el precio de preventa. Es nuestra
          forma de agradecerte por confiar desde el inicio y ayudarnos a validar el producto.
        </p>
      )}
    </>
  );
}
