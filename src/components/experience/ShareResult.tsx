"use client";

import { useState } from "react";
import { copy } from "@/content/copy";
import type { Product } from "@/content/products";
import { getSessionId, track } from "@/lib/analytics";

/**
 * Botón para compartir la imagen generada.
 * - Celular: abre el menú nativo para compartir (WhatsApp, Instagram…) con la
 *   imagen, un texto y el link.
 * - Si el navegador no puede compartir archivos: descarga la imagen.
 * La imagen lleva una marca chica de Glasspot Lab. El link lleva parámetros
 * utm para medir en el panel las visitas y reservas que llegan por recomendación.
 */
export function ShareResult({ product, imageUrl, uso }: { product: Product; imageUrl: string; uso?: string }) {
  const [estado, setEstado] = useState<"listo" | "preparando">("listo");
  const [aviso, setAviso] = useState<string | null>(null);

  async function compartir() {
    if (estado === "preparando") return;
    setEstado("preparando");
    setAviso(null);
    const ref = getSessionId().slice(0, 8);
    const link = `${window.location.origin}/p/${product.slug}?utm_source=compartido&utm_medium=usuario&utm_campaign=compartir&utm_content=${product.slug}&ref=${ref}`;
    const texto = copy.compartir.texto.replace("{producto}", product.nombre.toLowerCase());
    const base = { product: product.slug, usage: uso ?? "principal" };

    try {
      const blob = await conMarca(imageUrl);
      const archivo = new File([blob], `glasspot-${product.slug}.jpg`, { type: "image/jpeg" });

      if (navigator.canShare?.({ files: [archivo] })) {
        try {
          // sin `url`: en iPhone, si va junto con la imagen, WhatsApp descarta la imagen
          await navigator.share({ files: [archivo], text: `${texto}\n${link}` });
          track("result_shared", { ...base, method: "share" });
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") track("result_shared", { ...base, method: "cancelado" });
          else throw e;
        }
        return;
      }

      if (esNavegadorInterno()) {
        // Instagram/Facebook en iPhone no permiten descargar: copiamos el link.
        await navigator.clipboard?.writeText(`${texto} ${link}`).catch(() => {});
        setAviso(copy.compartir.copiado);
        track("result_shared", { ...base, method: "link_copiado" });
        return;
      }

      const url = URL.createObjectURL(archivo);
      const a = document.createElement("a");
      a.href = url;
      a.download = archivo.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setAviso(copy.compartir.descargada);
      track("result_shared", { ...base, method: "descarga" });
    } catch {
      // Último recurso: compartir solo el texto y el link.
      try {
        if (navigator.share) {
          await navigator.share({ text: texto, url: link });
          track("result_shared", { ...base, method: "solo_link" });
        }
      } catch {}
    } finally {
      setEstado("listo");
    }
  }

  return (
    <div className="mt-3 flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={compartir}
        disabled={estado === "preparando"}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-tinta px-5 text-[15px] font-medium hover:bg-tinta hover:text-papel transition-colors disabled:opacity-50"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
        </svg>
        {estado === "preparando" ? copy.compartir.preparando : copy.compartir.boton}
      </button>
      {aviso && <p className="text-xs text-gris-3 text-center aparecer">{aviso}</p>}
    </div>
  );
}

function esNavegadorInterno(): boolean {
  const ua = navigator.userAgent;
  return /Instagram|FBAN|FBAV|FB_IAB/i.test(ua) && /iPhone|iPad|iPod/i.test(ua);
}

function cargar(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = mal;
    img.src = src;
  });
}

/** Devuelve la imagen como JPEG con una pastilla chica de la marca abajo a la izquierda. */
async function conMarca(src: string): Promise<Blob> {
  const foto = await cargar(src);
  const canvas = document.createElement("canvas");
  canvas.width = foto.naturalWidth;
  canvas.height = foto.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(foto, 0, 0);

  try {
    const logo = await cargar("/marca/logotipo.svg");
    const W = canvas.width;
    const alto = Math.round(Math.max(18, W * 0.032)); // alto del logotipo
    const ancho = Math.round((alto * 1050) / 233);
    const pad = Math.round(alto * 0.55);
    const margen = Math.round(W * 0.03);
    const pw = ancho + pad * 2;
    const ph = alto + pad * 1.3;
    const x = margen;
    const y = canvas.height - margen - ph;
    ctx.fillStyle = "rgba(247, 246, 243, 0.92)";
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, ph / 2);
    ctx.fill();
    ctx.drawImage(logo, x + pad, y + (ph - alto) / 2, ancho, alto);
  } catch {
    // si el logo no carga, se comparte la imagen sin marca
  }

  return new Promise((ok, mal) => canvas.toBlob((b) => (b ? ok(b) : mal(new Error("toBlob"))), "image/jpeg", 0.9));
}
