import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://glasspot.com.ar"),
  title: "Glasspot Lab",
  description:
    "Transformamos espacios desaprovechados en nuevas posibilidades.",
  // Vista previa al compartir el link (WhatsApp, Instagram, etc.)
  openGraph: {
    type: "website",
    siteName: "Glasspot Lab",
    locale: "es_AR",
    title: "¿Y si el espacio que te falta ya estuviera en tu casa?",
    description: "Probá en tu propia ventana las soluciones de Glasspot Lab.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Soluciones de Glasspot Lab instaladas en una ventana" }],
  },
  // Etapa de prueba: no indexar en buscadores.
  robots: { index: false, follow: false },
  // Evita que Safari (iPhone) convierta automáticamente teléfonos, emails y
  // direcciones en enlaces, lo que altera la página antes de que cargue React.
  formatDetection: { telephone: false, email: false, address: false, date: false },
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
