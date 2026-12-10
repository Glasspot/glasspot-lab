"use client";

import { copy } from "@/content/copy";
import { formatPrice, type Product } from "@/content/products";
import type { ResultadoReserva } from "@/lib/reservas";
import { EncuestaPostReserva } from "./EncuestaPostReserva";
import { getCodigoRef, track } from "@/lib/analytics";
import { ButtonLink } from "@/components/Button";

/** Invitar a alguien más: menú de compartir del teléfono o, si no existe, copia el link. */
async function compartirSitio(slug: string) {
  const ref = getCodigoRef();
  const url = `${window.location.origin}/i/${ref}`;
  const text = copy.parteDelLab.textoCompartir;
  try {
    if (navigator.share) {
      await navigator.share({ text: `${text}\n${url}` });
      track("result_shared", { product: slug, usage: "invitar", method: "share", ref });
    } else {
      await navigator.clipboard.writeText(`${text} ${url}`);
      track("result_shared", { product: slug, usage: "invitar", method: "link_copiado", ref });
      alert("Link copiado.");
    }
  } catch {}
}

/** Mensaje después de completar la reserva. */
export function ReservaConfirmada({ product, resultado }: { product: Product; resultado?: ResultadoReserva | null }) {
  const t = copy.parteDelLab;
  const preventa = resultado?.enCupo && resultado.numero && resultado.precio;
  const llenar = (s: string) =>
    s
      .replace("{numero}", String(resultado?.numero ?? ""))
      .replace("{cupo}", String(resultado?.cupo ?? product.preventa?.cupo ?? ""))
      .replace("{precio}", resultado?.precio ? formatPrice(resultado.precio, product.moneda) : "")
      .replace("{dias}", String(product.preventa?.diasParaComprar ?? ""));
  return (
    <section className="py-10 text-center aparecer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/marca/isotipo.svg" alt="" aria-hidden className="mx-auto mb-8 h-14 w-auto" />
      <h1 className="text-[28px] leading-tight sm:text-4xl font-light tracking-tight">{t.titulo}</h1>
      {preventa && (
        <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-tinta bg-white px-5 py-4">
          <p className="text-2xl font-light tracking-tight">{llenar(t.numero)}</p>
          <p className="mt-2 text-[14px] leading-snug text-gris-4">{llenar(t.tuPrecio)}</p>
        </div>
      )}
      {resultado?.repetida && <p className="mt-4 text-sm text-gris-3">{t.repetida}</p>}
      {!resultado?.repetida && <EncuestaPostReserva product={product.slug} />}
      <div className="mt-5 mx-auto max-w-md space-y-3 text-[15px] text-gris-4 leading-relaxed">
        {t.parrafos.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {!preventa && <p className="font-medium text-tinta">{t.destacado}</p>}
        {t.gracias && <p>{t.gracias}</p>}
      </div>
      <div className="mt-10 max-w-xs mx-auto flex flex-col gap-3">
        <button
          type="button"
          onClick={() => compartirSitio(product.slug)}
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-tinta px-6 text-[15px] font-medium hover:bg-gris-1"
        >
          {copy.parteDelLab.compartir}
        </button>
        <ButtonLink href="/" variant="texto" className="self-center">
          {copy.cierre.volverInicio}
        </ButtonLink>
      </div>
    </section>
  );
}
