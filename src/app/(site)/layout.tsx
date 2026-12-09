import type { Metadata } from "next";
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
import { share } from "@/lib/og";

export const metadata: Metadata = {
  title: {
    default: "Lynk & Co Bolivia | Z20 eléctrico y 08 híbrido enchufable",
    template: "%s | Lynk & Co Bolivia",
  },
  description: site.description,
  ...share("/", "home", "Lynk & Co Bolivia | Lo extraordinario ha llegado", site.description),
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
  email: site.email,
  contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: site.email, areaServed: "BO", availableLanguage: ["es", "en"] },
  sameAs: site.social.map((s) => s.href).filter(Boolean),
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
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
    </>
  );
}
