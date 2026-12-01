"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

/** Sección de la página única que registra cuándo la persona llegó a verla. */
export function Seccion({
  id,
  className = "",
  children,
  etiqueta,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
  etiqueta?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let enviado = false;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !enviado) {
          enviado = true;
          track("section_viewed", { product: "escritorio", section: id });
          obs.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [id]);
  return (
    <section ref={ref} id={id} aria-label={etiqueta} className={`scroll-mt-6 ${className}`}>
      {children}
    </section>
  );
}

/** Lleva la vista a una sección de la página. */
export function irA(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
