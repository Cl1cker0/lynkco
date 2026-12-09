import type { Metadata } from "next";
import { share } from "@/lib/og";
import { Suspense } from "react";
import { Locator, LocatorFromParams } from "@/components/Locator";
import { supportMessage, locations } from "@/content/site";
import { CloseBand } from "@/components/CloseBand";
import { EmailLink } from "@/components/EmailLink";

export const metadata: Metadata = {
  title: "Showrooms y Servicio",
  description: "Showrooms y centros de servicio técnico de Lynk & Co en Santa Cruz, El Alto, La Paz, Cochabamba y Potosí, con General Automotors.",
  alternates: { canonical: "/showrooms" },
  ...share("/showrooms", "home", "Showrooms y Servicio | Lynk & Co Bolivia", "Showrooms y centros de servicio técnico de Lynk & Co en Santa Cruz, El Alto, La Paz, Cochabamba y Potosí, con General Automotors."),
};

export default function Page() {
  const jsonLd = locations
    .filter((l) => !l.soon && l.address)
    .map((l) => ({
      "@context": "https://schema.org",
      "@type": l.kind === "ventas" ? "AutoDealer" : "AutoRepair",
      name: `Lynk & Co ${l.name}, General Automotors`,
      address: { "@type": "PostalAddress", streetAddress: l.address, addressLocality: l.city, addressCountry: "BO" },
      hasMap: l.mapsUrl,
      brand: { "@type": "Brand", name: "Lynk & Co" },
    }));
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="pt-[calc(var(--nav-h)+56px)]">
        <div className="container-site flex flex-col gap-14 pb-24 md:pb-32">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
            <h1 className="max-w-[16ch] text-[length:var(--text-3xl)]">{supportMessage.title}</h1>
            <div className="flex max-w-[48ch] flex-col gap-3">
              <p className="text-ink-2">{supportMessage.body}</p>
              <p className="text-ink-2">
                ¿Prefieres escribirnos? <EmailLink source="showrooms" className="link-underline text-ink" />
              </p>
            </div>
          </div>
          <Suspense fallback={<Locator />}>
            <LocatorFromParams />
          </Suspense>
        </div>
      </section>
      <CloseBand />
    </>
  );
}
