import type { Metadata, Viewport } from "next";
import { Albert_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { PromoPopup } from "@/components/PromoPopup";
import { Analytics } from "@/components/Analytics";
import { Reveals } from "@/components/Reveals";
import { NoHash, SkipLink } from "@/components/NoHash";
import { WIP } from "@/lib/wip";
import { WipGate } from "@/components/wip/Wip";
import { site } from "@/content/site";
import { share, siteBase } from "@/lib/og";

const albert = Albert_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-albert",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteBase),
  title: {
    default: "Lynk & Co Bolivia | Z20 eléctrico y 08 híbrido enchufable",
    template: "%s | Lynk & Co Bolivia",
  },
  description: site.description,
  ...share("/", "home", "Lynk & Co Bolivia | Lo extraordinario ha llegado", site.description),
};

export const viewport: Viewport = {
  themeColor: "#131313",
  colorScheme: "dark",
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  name: "Lynk & Co Bolivia",
  brand: { "@type": "Brand", name: "Lynk & Co" },
  parentOrganization: { "@type": "Organization", name: "General Automotors" },
  description: site.description,
  url: site.url,
  areaServed: "Bolivia",
  sameAs: site.social.map((s) => s.href).filter(Boolean),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-BO" className={albert.variable} suppressHydrationWarning>
      <body>
        <script
          // Marca la página lista para JS antes del primer pintado: sin JS, todo se ve.
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js-ready')" }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <SkipLink />
        <NoHash />
        <SiteHeader />
        <main id="contenido">{WIP ? <WipGate>{children}</WipGate> : children}</main>
        <SiteFooter />
        <Reveals />
        {!WIP && <WhatsAppFab />}
        {!WIP && <PromoPopup />}
        <Analytics />
      </body>
    </html>
  );
}
