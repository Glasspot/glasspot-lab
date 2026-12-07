import { dbSelect } from "@/lib/server/db";

/** Cantidad de reservas guardadas para un producto (cuenta real, para el cupo de preventa). */
export async function contarReservas(producto: string): Promise<number> {
  const filas = await dbSelect<{ id: number }>(
    "contactos",
    `select=id&tipo=eq.reserva&producto=eq.${encodeURIComponent(producto)}`,
  );
  return filas.length;
}
