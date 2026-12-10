"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { copy } from "@/content/copy";
import { formatPrice, type Product } from "@/content/products";
import { track } from "@/lib/analytics";
import { experienciaUsada, type Recorrido } from "@/lib/journey";
import { armarRegistro, registrarReserva, type ResultadoReserva } from "@/lib/reservas";
import { usePreventa } from "@/lib/preventa";
import { Button } from "@/components/Button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const telefonoValido = (v: string) => /^\+?\d{8,15}$/.test(v.replace(/[\s\-().]/g, ""));

/** Formulario de reserva gratuita del precio de lanzamiento. No pide pagos. */
export function ReserveForm({
  product,
  precio,
  variante,
  recorrido,
  onDone,
  onVolver,
}: {
  product: Product;
  precio: number;
  variante: number;
  recorrido: Recorrido;
  onDone: (resultado: ResultadoReserva) => void;
  onVolver?: () => void;
}) {
  const t = copy.reserva;
  const pv = usePreventa(product, precio);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [consProducto, setConsProducto] = useState(false);
  const [consPromos, setConsPromos] = useState(false);
  const [tamano, setTamano] = useState<"actual" | "mas_grande" | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const started = useRef(false);
  const abierto = useRef(false);

  useEffect(() => {
    if (abierto.current) return;
    abierto.current = true;
    track("reservation_form_opened", { product: product.slug, price: precio, variant: variante, path: recorrido });
  }, [product.slug, precio, variante, recorrido]);

  function markStarted() {
    if (started.current) return;
    started.current = true;
    track("contact_form_started", { product: product.slug, path: recorrido });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const em = email.trim();
    const tel = telefono.trim();
    if (!em && !tel) return setError(t.errorFaltaContacto);
    if (em && !EMAIL_RE.test(em)) return setError(t.errorEmail);
    if (tel && !telefonoValido(tel)) return setError(t.errorTelefono);
    if (!consProducto) return setError(t.errorConsentimiento);
    setError(null);
    setEnviando(true);
    const resultado = await registrarReserva(
      armarRegistro({
        producto: product.slug,
        precio,
        moneda: product.moneda,
        variantePrecio: variante,
        recorrido,
        usoExperiencia: recorrido === "interactivo" || experienciaUsada(product.slug),
        nombre: nombre.trim() || undefined,
        email: em || undefined,
        telefono: tel || undefined,
        consentimientoProducto: consProducto,
        consentimientoPromociones: consPromos,
        tamano,
      }),
    );
    setEnviando(false);
    if (!resultado) return setError(t.errorGuardado);
    onDone(resultado);
  }

  const input =
    "w-full min-h-12 rounded-xl border border-gris-2 bg-white px-4 text-[16px] focus:border-tinta outline-none";

  return (
    <section className="aparecer">
      <h1 className="text-[26px] leading-tight sm:text-3xl font-light tracking-tight">{t.titulo}</h1>
      <div className="mt-4 space-y-3 text-[15px] text-gris-4 leading-relaxed">
        {t.parrafos.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p className="font-medium text-tinta">{t.destacado}</p>
        {t.cierreTexto.map((p) => (
          <p key={p} className="text-sm text-gris-3">{p}</p>
        ))}
      </div>

      <div className="mt-6 flex items-baseline justify-between rounded-xl border border-gris-1 bg-white px-4 py-3">
        <span className="text-xs uppercase tracking-[0.16em] text-gris-3">
          {t.precioReservado} · {product.nombre}
        </span>
        <span className="text-lg font-light">
          {pv.activa && <s className="mr-2 text-sm text-gris-3">{formatPrice(precio, product.moneda)}</s>}
          {formatPrice(pv.precio, product.moneda)}
        </span>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-4">
        <div>
          <label htmlFor="r-nombre" className="block text-sm font-medium mb-2">
            {t.nombre} <span className="font-normal text-gris-3">{t.opcional}</span>
          </label>
          <input id="r-nombre" type="text" autoComplete="given-name" value={nombre} onFocus={markStarted}
            onChange={(e) => setNombre(e.target.value)} className={input} maxLength={80} />
        </div>
        <div>
          <label htmlFor="r-email" className="block text-sm font-medium mb-2">{t.email}</label>
          <input id="r-email" type="email" inputMode="email" autoComplete="email" placeholder={t.placeholderEmail}
            value={email} onFocus={markStarted}
            onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }} className={input} />
        </div>
        <div>
          <label htmlFor="r-tel" className="block text-sm font-medium mb-2">{t.telefono}</label>
          <input id="r-tel" type="tel" inputMode="tel" autoComplete="tel" placeholder={t.placeholderTelefono}
            value={telefono} onFocus={markStarted}
            onChange={(e) => { setTelefono(e.target.value); if (error) setError(null); }} className={input} />
          <p className="mt-2 text-xs text-gris-3">{t.ayudaContacto}</p>
        </div>

        {/* Validación de tamaños: una sola pregunta opcional, de un toque */}
        <fieldset>
          <legend className="text-sm text-tinta">
            {t.tamano.pregunta} <span className="text-gris-3">{t.opcional}</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                ["actual", t.tamano.actual],
                ["mas_grande", t.tamano.masGrande],
              ] as const
            ).map(([v, etiqueta]) => (
              <button
                key={v}
                type="button"
                aria-pressed={tamano === v}
                onClick={() => setTamano(tamano === v ? undefined : v)}
                className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${
                  tamano === v ? "border-tinta bg-tinta text-papel" : "border-gris-2 bg-white text-tinta hover:border-tinta"
                }`}
              >
                {etiqueta}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex items-start gap-3 text-sm text-gris-4 cursor-pointer">
          <input type="checkbox" checked={consProducto}
            onChange={(e) => { setConsProducto(e.target.checked); markStarted(); if (error) setError(null); }}
            className="mt-0.5 h-5 w-5 accent-tinta shrink-0" />
          <span>
            <span className="text-tinta">{t.consentimientoProducto}</span>{" "}
            <Link href="/privacidad" target="_blank" className="text-gris-3 underline underline-offset-4">
              (Ver política de privacidad)
            </Link>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm text-gris-4 cursor-pointer">
          <input type="checkbox" checked={consPromos} onChange={(e) => setConsPromos(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-tinta shrink-0" />
          <span>{t.consentimientoPromociones} <span className="text-gris-3">{t.opcional}</span></span>
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-700">{error}</p>
        )}

        <Button type="submit" disabled={enviando}>{t.boton}</Button>
        <p className="text-xs text-gris-3 leading-relaxed text-center">{t.aclaracion}</p>
      </form>

      {onVolver && (
        <div className="mt-6 flex justify-center">
          <Button variant="texto" onClick={onVolver}>{t.volver}</Button>
        </div>
      )}
    </section>
  );
}
