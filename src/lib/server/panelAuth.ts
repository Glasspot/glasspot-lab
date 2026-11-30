/**
 * Acceso al panel de medición.
 * La contraseña está en la variable de entorno PANEL_CLAVE (Vercel).
 * Al ingresar se guarda una cookie con una firma derivada de la clave: si la
 * clave cambia en Vercel, todas las sesiones abiertas quedan cerradas.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE_PANEL = "gl_panel";
export const DURACION_SESION = 60 * 60 * 24 * 30; // 30 días

const clave = () => process.env.PANEL_CLAVE || "";

export function panelConfigurado(): boolean {
  return clave().length >= 8;
}

export function firmaSesion(): string {
  return createHmac("sha256", clave()).update("glasspot-panel-v1").digest("hex");
}

function iguales(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function claveCorrecta(intento: string): boolean {
  return panelConfigurado() && iguales(intento, clave());
}

export async function sesionValida(): Promise<boolean> {
  if (!panelConfigurado()) return false;
  const c = (await cookies()).get(COOKIE_PANEL)?.value ?? "";
  return iguales(c, firmaSesion());
}
