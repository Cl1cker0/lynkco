import type { Metadata } from "next";
import { site } from "@/content/site";

// Dirección pública del sitio para las vistas previas (WhatsApp, Discord, Facebook…).
// En Vercel toma el dominio de producción del proyecto; con dominio propio, ese dominio.
export const siteBase =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : site.url);

const cards = {
  home: { src: "/og/home-v2.jpg", alt: "Lynk & Co Z20 y Lynk & Co 08 blancos en un estudio oscuro. Lo extraordinario ha llegado." },
  testdrive: { src: "/og/testdrive-v2.jpg", alt: "Test drive del Lynk & Co Z20 y del 08 en Bolivia" },
  z20: { src: "/og/z20-v2.jpg", alt: "Lynk & Co Z20 blanco de perfil, 100 % eléctrico: 530 km de autonomía y 5 estrellas Euro NCAP" },
  "08": { src: "/og/08-v2.jpg", alt: "Lynk & Co 08 blanco de perfil, híbrido enchufable: 1.400 km de autonomía (CLTC) y 5 estrellas Euro NCAP" },
} as const;

// Tarjeta para compartir: imagen 1200×630 en JPG, título y descripción iguales en todas las redes.
export function share(path: string, card: keyof typeof cards, title: string, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  const image = { url: cards[card].src, width: 1200, height: 630, alt: cards[card].alt, type: "image/jpeg" };
  return {
    openGraph: { type: "website", locale: "es_BO", siteName: site.name, url: path, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
