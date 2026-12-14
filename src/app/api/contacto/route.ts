/**
 * POST /api/contacto — guarda una reserva de precio o una suscripción a novedades.
 * Es la única ruta que recibe datos personales, y solo los guarda en la base
 * de datos (nunca en eventos ni registros del servidor).
 */

import { NextResponse } from "next/server";
import { getProduct, precioPreventa } from "@/content/products";
import { contextoVisitante, dbConfigurada, dbInsert, dbSelect } from "@/lib/server/db";
import { contarReservas } from "@/lib/server/preventa";
import { enviarEventosMeta } from "@/lib/server/metaCapi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const texto = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const entero = (v: unknown) => (typeof v === "number" && Number.isInteger(v) ? v : null);

export async function POST(req: Request) {
  let d: Record<string, unknown>;
  try {
    d = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const tipo = d.tipo === "reserva" ? "reserva" : d.tipo === "novedades" ? "novedades" : null;
  const producto = texto(d.producto, 40);
  const sesion = texto(d.sesion, 64);
  if (!tipo || !producto || !getProduct(producto) || !sesion) return NextResponse.json({ ok: false }, { status: 400 });

  let email = texto(d.email, 160);
  let telefono = texto(d.telefono, 40);
  if (email && !EMAIL_RE.test(email)) email = null;
  if (telefono && !/^\+?\d{8,15}$/.test(telefono.replace(/[\s\-().]/g, ""))) telefono = null;
  if (!email && !telefono) return NextResponse.json({ ok: false, code: "contacto" }, { status: 400 });
  if (d.consentimientoProducto !== true) return NextResponse.json({ ok: false, code: "consentimiento" }, { status: 400 });

  if (!dbConfigurada()) {
    console.error("[contacto] base de datos no configurada: el contacto NO se guardó");
    return NextResponse.json({ ok: false, code: "no_configurado" }, { status: 503 });
  }

  // Preventa: el servidor decide el número de reserva y el precio (cupo real, una reserva por persona).
  const product = getProduct(producto)!;
  let precio = entero(d.precio);
  let precioLista: number | null = null;
  let numero: number | null = null;
  let enCupo = false;
  if (tipo === "reserva" && product.preventa) {
    precioLista = precio !== null && product.precios.includes(precio) ? precio : product.precios[0];
    try {
      const filtros = [email && `email.eq.${email.toLowerCase()}`, telefono && `telefono.eq.${telefono}`].filter(Boolean).join(",");
      const previas = await dbSelect<{ numero_reserva: number | null; precio: number | null }>(
        "contactos",
        `select=numero_reserva,precio&tipo=eq.reserva&producto=eq.${encodeURIComponent(producto)}&or=(${encodeURIComponent(filtros)})&order=creado.asc&limit=1`,
      );
      if (previas.length) {
        const p = previas[0];
        const cupo = product.preventa.cupo;
        return NextResponse.json({
          ok: true,
          repetida: true,
          numero: p.numero_reserva,
          precio: p.precio,
          enCupo: !!p.numero_reserva && p.numero_reserva <= cupo,
          cupo,
        });
      }
      numero = (await contarReservas(producto)) + 1;
    } catch (e) {
      console.error("[contacto] no se pudo calcular el cupo", e);
    }
    // Si no se pudo contar, se respeta la preventa que la persona vio en pantalla.
    enCupo = numero === null || numero <= product.preventa.cupo;
    precio = enCupo ? precioPreventa(precioLista, product) : precioLista;
  }

  const origen = (d.origen && typeof d.origen === "object" ? d.origen : {}) as Record<string, unknown>;
  const { dispositivo, pais } = contextoVisitante(req);
  const ok = await dbInsert("contactos", {
    tipo,
    sesion,
    producto,
    nombre: texto(d.nombre, 80),
    email: email?.toLowerCase() ?? null,
    telefono,
    precio,
    precio_lista: precioLista,
    numero_reserva: numero,
    moneda: texto(d.moneda, 8),
    variante_precio: entero(d.variantePrecio),
    recorrido: texto(d.recorrido, 20),
    uso_experiencia: typeof d.usoExperiencia === "boolean" ? d.usoExperiencia : null,
    consentimiento_producto: true,
    consentimiento_promociones: d.consentimientoPromociones === true,
    tamano: d.tamano === "actual" || d.tamano === "mas_grande" ? d.tamano : null,
    version_consentimiento: texto(d.versionConsentimiento, 40),
    ...Object.fromEntries(UTM.map((k) => [k, texto(origen[k], 100)])),
    dispositivo,
    pais,
  });
  if (!ok) return NextResponse.json({ ok: false, code: "db" }, { status: 502 });

  // Lead para Meta (API de conversiones): solo reservas nuevas, contacto en hash.
  const meta = (d.meta && typeof d.meta === "object" ? d.meta : {}) as Record<string, unknown>;
  const eventId = texto(meta.eventId, 64);
  if (tipo === "reserva" && eventId) {
    await enviarEventosMeta(req, [
      {
        event_name: "Lead",
        event_id: eventId,
        event_source_url: texto(meta.url, 500),
        fbp: texto(meta.fbp, 200),
        fbc: texto(meta.fbc, 500),
        email,
        telefono,
        custom_data: {
          content_ids: [producto],
          value: precio ?? undefined,
          currency: "ARS",
          price_variant: entero(d.variantePrecio) ?? undefined,
        },
      },
    ]);
  }
  return NextResponse.json({ ok: true, numero, precio, enCupo, cupo: product.preventa?.cupo ?? null });
}
