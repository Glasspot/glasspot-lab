"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { formatPrice, getProduct, type Product } from "@/content/products";
import { usePreventa } from "@/lib/preventa";
import { irA } from "./Seccion";

/** Botón fijo abajo en el celular: aparece después del inicio y se oculta en la reserva. */
export function CtaFija() {
  const [visible, setVisible] = useState(false);
  const product = getProduct("escritorio") as Product;
  const pv = usePreventa(product, product.precios[0]);
  const precio = formatPrice(pv.precio, product.moneda);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    const reserva = document.getElementById("reserva");
    const probar = document.getElementById("probar");
    if (!hero || !reserva || !probar) return;
    let pasoHero = false;
    const ocultas = new Set<Element>();
    const actualizar = () => setVisible(pasoHero && ocultas.size === 0);
    const o1 = new IntersectionObserver(([e]) => {
      pasoHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      actualizar();
    });
    // Se oculta mientras se ve la reserva o la experiencia con IA (para no tapar sus botones).
    const o2 = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) ocultas.add(e.target);
        else ocultas.delete(e.target);
      }
      actualizar();
    });
    o1.observe(hero);
    o2.observe(reserva);
    o2.observe(probar);
    return () => {
      o1.disconnect();
      o2.disconnect();
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-3 sm:hidden transition-transform duration-300 ${visible ? "translate-y-0" : "translate-y-full"}`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      aria-hidden={!visible}
    >
      <button
        type="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => {
          track("price_direct_clicked", { product: "escritorio", from: "cta_fija" });
          irA("reserva");
        }}
        className="w-full min-h-12 rounded-full bg-tinta text-papel text-[15px] font-medium shadow-lg shadow-black/20"
      >
        {pv.activa ? `Reservá a ${precio} · primeros ${pv.cupoTotal}` : `Reservá tu precio · ${precio}`}
      </button>
    </div>
  );
}
