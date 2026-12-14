import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://glasspot.com.ar"),
  title: "Glasspot · Tu ventana puede ser el escritorio que tu cuerpo te venía pidiendo",
  description:
    "Un escritorio que se fija a tu ventana para trabajar un rato de pie. Sin perforar y sin ocupar lugar.",
  // Vista previa al compartir el link (WhatsApp, Instagram, etc.)
  openGraph: {
    type: "website",
    siteName: "Glasspot Lab",
    locale: "es_AR",
    title: "¿Muchas horas sentado? Tu ventana puede ser el escritorio que tu cuerpo te venía pidiendo.",
    description: "Un escritorio para tu ventana, para trabajar un rato de pie. Probalo en tu ventana.",
    images: [{ url: "/og-escritorio.jpg", width: 1200, height: 630, alt: "Persona trabajando de pie con su notebook sobre un escritorio fijado a la ventana" }],
  },
  // Etapa de prueba: no indexar en buscadores.
  robots: { index: false, follow: false },
  // Evita que Safari (iPhone) convierta automáticamente teléfonos, emails y
  // direcciones en enlaces, lo que altera la página antes de que cargue React.
  formatDetection: { telephone: false, email: false, address: false, date: false },
  // Verificación del dominio en Meta (portfolio comercial Glasspot).
  other: { "facebook-domain-verification": "marrjyhv1qokgppvqqf5l06o8ikh2x" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f6f3",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" suppressHydrationWarning>
      <body className="min-h-dvh flex flex-col" suppressHydrationWarning>
        <SiteHeader />
        <main className="flex-1 w-full">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
