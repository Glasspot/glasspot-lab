"use client";

import { useEffect, useRef, useState } from "react";
import { getProduct, type Product } from "@/content/products";
import { getPriceVariant } from "@/lib/experiment";
import { PriceBlock } from "@/components/reserva/PriceBlock";
import { ReserveForm } from "@/components/reserva/ReserveForm";
import { ReservaConfirmada } from "@/components/reserva/ReservaConfirmada";
import type { ResultadoReserva } from "@/lib/reservas";
import { irA } from "./Seccion";

/** Precio y reserva dentro de la página única (recorrido "directo"). */
export function ReservaInline() {
  const product = getProduct("escritorio") as Product;
  const [precio, setPrecio] = useState<{ index: number; precio: number } | null>(null);
  const [paso, setPaso] = useState<"precio" | "formulario" | "listo">("precio");
  const pasoPrevio = useRef(paso);
  const [resultado, setResultado] = useState<ResultadoReserva | null>(null);

  useEffect(() => setPrecio(getPriceVariant(product)), [product]);
  // Solo cuando el paso cambia de verdad (no al montar, ni en el doble montaje de desarrollo).
  useEffect(() => {
    if (pasoPrevio.current === paso) return;
    pasoPrevio.current = paso;
    irA("reserva");
  }, [paso]);

  if (!precio) return null;
  if (paso === "listo") return <ReservaConfirmada product={product} resultado={resultado} />;
  if (paso === "formulario")
    return (
      <ReserveForm
        product={product}
        precio={precio.precio}
        variante={precio.index}
        recorrido="directo"
        onDone={(r) => {
          setResultado(r);
          setPaso("listo");
        }}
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
