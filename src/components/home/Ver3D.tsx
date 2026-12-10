"use client";

import { useState } from "react";
import { Viewer3D } from "@/components/Viewer3D";
import { track } from "@/lib/analytics";
import type { Product } from "@/content/products";

/** El 3D (y la realidad aumentada) detrás de un botón: no ocupa una pantalla ni carga el modelo si nadie lo pide. */
export function Ver3D({ product }: { product: Product }) {
  const [abierto, setAbierto] = useState(false);
  if (!product.modelo3d) return null;
  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => {
          setAbierto(true);
          track("section_viewed", { product: product.slug, section: "ver-3d" });
        }}
        className="inline-flex min-h-11 items-center gap-2 text-[15px] text-tinta underline underline-offset-4 decoration-gris-2 hover:decoration-tinta"
      >
        Verlo en 3D{product.ar ? " o en tu pared" : ""} →
      </button>
    );
  }
  return (
    <Viewer3D
      src={product.modelo3d}
      alt="Modelo 3D del escritorio de ventana"
      product={product.slug}
      orbita={product.orbita3d}
      ar={product.ar}
    />
  );
}
