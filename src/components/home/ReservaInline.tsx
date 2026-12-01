"use client";

import { useEffect, useRef, useState } from "react";
import { getProduct, type Product } from "@/content/products";
import { getPriceVariant } from "@/lib/experiment";
import { PriceBlock } from "@/components/reserva/PriceBlock";
import { ReserveForm } from "@/components/reserva/ReserveForm";
import { ReservaConfirmada } from "@/components/reserva/ReservaConfirmada";
import { irA } from "./Seccion";

/** Precio y reserva dentro de la página única (recorrido "directo"). */
export function ReservaInline() {
  const product = getProduct("escritorio") as Product;
  const [precio, setPrecio] = useState<{ index: number; precio: number } | null>(null);
  const [paso, setPaso] = useState<"precio" | "formulario" | "listo">("precio");
  const primero = useRef(true);

  useEffect(() => setPrecio(getPriceVariant(product)), [product]);
  useEffect(() => {
    if (primero.current) {
      primero.current = false;
      return;
    }
    irA("reserva");
  }, [paso]);

  if (!precio) return null;
  if (paso === "listo") return <ReservaConfirmada product={product} />;
  if (paso === "formulario")
    return (
      <ReserveForm
        product={product}
        precio={precio.precio}
        variante={precio.index}
        recorrido="directo"
        onDone={() => setPaso("listo")}
        onVolver={() => setPaso("precio")}
      />
    );
  return (
    <PriceBlock
      product={product}
      precio={precio.precio}
      variante={precio.index}
      recorrido="directo"
      onReservar={() => setPaso("formulario")}
    />
  );
}
