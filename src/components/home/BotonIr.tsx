"use client";

import { track } from "@/lib/analytics";
import { irA } from "./Seccion";

/** Botón que lleva a una sección (y registra el clic). */
export function BotonIr({
  a,
  children,
  variante = "primario",
  evento,
}: {
  a: string;
  children: React.ReactNode;
  variante?: "primario" | "secundario" | "claro" | "texto";
  evento?: "price_direct_clicked";
}) {
  const estilos = {
    primario: "bg-tinta text-papel hover:bg-gris-4",
    secundario: "border border-tinta text-tinta hover:bg-gris-1",
    claro: "bg-papel text-tinta",
    texto: "!min-h-0 !px-0 underline underline-offset-4 decoration-gris-2 hover:decoration-tinta text-tinta",
  }[variante];
  return (
    <button
      type="button"
      onClick={() => {
        if (evento) track(evento, { product: "escritorio", from: a });
        irA(a);
      }}
      className={`inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[15px] font-medium transition-colors ${estilos}`}
    >
      {children}
    </button>
  );
}
