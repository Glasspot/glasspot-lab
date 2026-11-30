/**
 * Acceso a la base de datos (Supabase) desde el servidor, sin dependencias.
 * Usa la API REST de Supabase con la clave secreta, que solo existe en el
 * servidor (variables de entorno de Vercel). Nunca se envía al navegador.
 *
 *   SUPABASE_URL          https://<proyecto>.supabase.co
 *   SUPABASE_SECRET_KEY   clave secreta (sb_secret_…) o service_role (legado)
 */

const URL_BASE = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const CLAVE = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export function dbConfigurada(): boolean {
  return !!URL_BASE && !!CLAVE;
}

function headers(extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { apikey: CLAVE, "Content-Type": "application/json", ...extra };
  // Las claves legadas (JWT) también van en Authorization; las nuevas sb_secret_ no.
  if (CLAVE.startsWith("eyJ")) h.Authorization = `Bearer ${CLAVE}`;
  return h;
}

export async function dbInsert(tabla: string, filas: Record<string, unknown> | Record<string, unknown>[]): Promise<boolean> {
  if (!dbConfigurada()) return false;
  try {
    const res = await fetch(`${URL_BASE}/rest/v1/${tabla}`, {
      method: "POST",
      headers: headers({ Prefer: "return=minimal" }),
      body: JSON.stringify(filas),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`[db] insert ${tabla}`, res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[db] insert ${tabla}`, e);
    return false;
  }
}

export async function dbRpc<T>(funcion: string, args: Record<string, unknown>): Promise<T[]> {
  if (!dbConfigurada()) throw new Error("Base de datos no configurada");
  const res = await fetch(`${URL_BASE}/rest/v1/rpc/${funcion}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${funcion}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T[];
}

export async function dbSelect<T>(tabla: string, query: string): Promise<T[]> {
  if (!dbConfigurada()) throw new Error("Base de datos no configurada");
  const res = await fetch(`${URL_BASE}/rest/v1/${tabla}?${query}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error(`${tabla}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T[];
}

/** Datos del visitante que aporta Vercel (sin IP ni datos personales). */
export function contextoVisitante(req: Request): { dispositivo: string; pais: string | null } {
  const ua = req.headers.get("user-agent") ?? "";
  const dispositivo = /iPhone|iPad|iPod/i.test(ua)
    ? "ios"
    : /Android/i.test(ua)
      ? "android"
      : /Mobile/i.test(ua)
        ? "movil"
        : "escritorio";
  const app = /Instagram/i.test(ua) ? "+instagram" : /FBAN|FBAV|FB_IAB/i.test(ua) ? "+facebook" : "";
  return { dispositivo: dispositivo + app, pais: req.headers.get("x-vercel-ip-country") };
}
