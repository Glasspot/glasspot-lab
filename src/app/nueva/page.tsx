import { permanentRedirect } from "next/navigation";

// /nueva fue la dirección de revisión; ahora la página vive en el inicio.
export default function NuevaPage() {
  permanentRedirect("/");
}
