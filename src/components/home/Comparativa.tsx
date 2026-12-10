"use client";

import { formatPrice, getProduct, type Product } from "@/content/products";
import { usePreventa } from "@/lib/preventa";

/**
 * Pilar fundacional (Martín, 10/12/2026): los escritorios elevables son una excelente solución;
 * glasspot democratiza trabajar de pie. Cuatro diferenciales: precio, espacio, complementariedad, portabilidad.
 * Precio de referencia: promedio de los 17 escritorios elevables eléctricos completos con +100 vendidos
 * en Mercado Libre (búsqueda "escritorio elevable eléctrico", 10/12/2026): $330.996, mediana $324.780,
 * rango $230.099–$530.000. Excluidos: tablas sueltas, estructuras sin tapa e importados. Revisar cada tanto.
 */
const PROMEDIO_ELEVABLE = 331000;
const FILAS: { t: string; elevable: string; glasspot: (precio: string) => string }[] = [
  { t: "Precio", elevable: "$331.000 en promedio", glasspot: (p) => p },
  { t: "Espacio", elevable: "Unos 120 × 60 cm de tu piso", glasspot: () => "Cero: queda en el vidrio" },
  { t: "Tu escritorio", elevable: "Lo reemplaza", glasspot: () => "Lo complementa" },
  { t: "Si te mudás", elevable: "Un mueble más para trasladar", glasspot: () => "Lo despegás y te lo llevás" },
  // Honesto con lo que el elevable hace mejor (escritorio completo), con foco en lo de glasspot
  {
    t: "Ideal para",
    elevable: "Armar un puesto completo que sube y baja",
    glasspot: () => "Pararte un rato con tu notebook, sin gastar de más ni ocupar lugar",
  },
];

export function Comparativa() {
  const product = getProduct("escritorio") as Product;
  const pv = usePreventa(product, product.precios[0]);
  const precio = formatPrice(pv.precio, product.moneda);
  const proporcion = pv.precio / PROMEDIO_ELEVABLE;
  const cierre = proporcion < 0.4 ? "Casi un tercio del precio." : "Menos de la mitad del precio.";

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.2em] text-gris-3">Por qué glasspot</p>
      <h2 className="mt-3 text-[28px] leading-[1.12] sm:text-[44px] font-light tracking-tight">
        Los escritorios elevables son una excelente solución.
      </h2>
      <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-gris-4">
        Pero ¿y si vivís en un espacio chico, o no querés gastar tanto para trabajar un rato de pie? Por eso aprovechamos
        una superficie que ya tenés en casa: <strong className="font-medium text-tinta">tu ventana</strong>.
      </p>

      <div className="mt-8 grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1.1fr)] items-stretch text-[13px] sm:text-[15px]">
        {/* encabezados */}
        <div />
        <div className="px-2 pb-3 text-center text-gris-3 sm:px-4">Escritorio elevable</div>
        <div className="rounded-t-2xl bg-tinta px-2 pt-4 pb-3 text-center font-semibold text-papel sm:px-4">glasspot</div>
        {FILAS.map(({ t, elevable, glasspot }, i) => {
          const ultima = i === FILAS.length - 1;
          return (
            <div key={t} className="contents">
              <div className="border-t border-gris-1 py-4 pr-2 text-gris-3">{t}</div>
              <div className="border-t border-gris-1 px-2 py-4 text-center leading-snug text-gris-4 sm:px-4">{elevable}</div>
              <div
                className={`border-t border-white/15 bg-tinta px-2 py-4 text-center leading-snug text-papel sm:px-4 ${
                  ultima ? "rounded-b-2xl" : ""
                }`}
              >
                <span aria-hidden className="mr-1">✓</span>
                <span className={i === 0 ? "font-semibold" : ""}>{glasspot(precio)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-xl sm:text-2xl font-light leading-snug">
        {cierre} <strong className="font-medium">Cero espacio.</strong>
      </p>
      <p className="mt-3 text-xs text-gris-3">
        Promedio de los escritorios elevables eléctricos más vendidos en Mercado Libre (más de 100 ventas cada uno),
        relevados en diciembre de 2026.
      </p>
    </div>
  );
}
