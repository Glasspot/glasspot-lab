import type { Metadata } from "next";
import { PaginaUnica } from "@/components/home/PaginaUnica";

export const metadata: Metadata = {
  title: "Glasspot · No cambies tu escritorio. Cambiá tu rutina.",
  description: "Un escritorio que se fija a tu ventana para trabajar un rato de pie. Sin perforar y sin ocupar lugar.",
  robots: { index: false, follow: false },
};

// Versión nueva en revisión (01/12/2026). Cuando se apruebe, pasa a ser la página de inicio.
export default function NuevaPage() {
  return <PaginaUnica />;
}
