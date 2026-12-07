"use client";

import { useEffect, useState } from "react";
import { precioPreventa, type Product } from "@/content/products";

export type Cupo = { activa: boolean; cupo?: number; reservas?: number | null; quedan?: number | null };

/** A partir de cuántas reservas se muestra "Quedan X lugares" (con pocas, el contador resta más de lo que suma). */
export const MOSTRAR_CONTADOR_DESDE = 15;

const cache = new Map<string, Promise<Cupo>>();

function pedirCupo(slug: string): Promise<Cupo> {
  if (!cache.has(slug)) {
    cache.set(
      slug,
      fetch(`/api/cupo?producto=${slug}`)
        .then((r) => (r.ok ? (r.json() as Promise<Cupo>) : { activa: true }))
        .catch(() => ({ activa: true })),
    );
  }
  return cache.get(slug)!;
}

/**
 * Estado de la preventa. Mientras carga, asume que está activa (el cupo tarda en llenarse);
 * el precio definitivo lo decide el servidor al guardar la reserva.
 */
export function usePreventa(product: Product, lista: number) {
  const [cupo, setCupo] = useState<Cupo>({ activa: !!product.preventa });
  useEffect(() => {
    if (!product.preventa) return;
    let vivo = true;
    pedirCupo(product.slug).then((c) => vivo && setCupo(c));
    return () => {
      vivo = false;
    };
  }, [product]);
  const activa = !!product.preventa && cupo.activa;
  return {
    activa,
    precio: activa ? precioPreventa(lista, product) : lista,
    lista,
    cupoTotal: product.preventa?.cupo ?? 0,
    descuento: Math.round((product.preventa?.descuento ?? 0) * 100),
    dias: product.preventa?.diasParaComprar ?? 0,
    quedan: activa && typeof cupo.reservas === "number" && cupo.reservas >= MOSTRAR_CONTADOR_DESDE ? cupo.quedan ?? null : null,
  };
}
