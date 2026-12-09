import type { Model } from "@/content/models";
import { site } from "@/content/site";
import { ModelHero } from "./ModelHero";
import { ModelSubNav } from "./ModelSubNav";
import { ExteriorSelector, InteriorSelector } from "./ColorSelector";

import { VersionsSection } from "./VersionsSection";
import { FeatureSection, Gallery, SafetySection, SpecsSection } from "./ModelSections";
import { EnergySection } from "./EnergySection";
import { Energy08 } from "./Energy08";
import { ClosingHero } from "./ClosingHero";

export function ModelPage({ model }: { model: Model }) {
  const jsonLd = model.versions.map((v) => ({
    "@context": "https://schema.org",
    "@type": "Car",
    name: `Lynk & Co ${v.name}`,
    brand: { "@type": "Brand", name: "Lynk & Co" },
    model: model.slug === "z20" ? "Z20" : "08",
    vehicleConfiguration: v.short,
    url: `${site.url}/${model.slug}`,
    seller: { "@type": "AutoDealer", name: "General Automotors" },
    additionalProperty: v.figures.map((f) => ({ "@type": "PropertyValue", name: f.label, value: f.value, unitText: f.unit })),
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ModelHero model={model} />
      <ModelSubNav model={model} />
      <FeatureSection id="diseno" title={model.exterior.title} body={model.exterior.body} items={model.exterior.items}>
        <div id="colores" className="flex scroll-mt-14 flex-col gap-12 pt-16 md:pt-24">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
            <h3 className="max-w-[18ch] text-[length:var(--text-3xl)]">Elige tu estilo.</h3>
            <p className="max-w-[48ch] text-ink-2">Encuentra el color que mejor refleja tu personalidad.</p>
          </div>
          <ExteriorSelector paints={model.paints} modelName={model.name} />
        </div>
      </FeatureSection>

      <FeatureSection
        id="interior"
        title={model.comfort.title}
        body={model.comfort.body}
        items={model.comfort.items}
        tone="light"
        lead={
          <div className="[&_.text-ink-2]:text-light-muted [&_.text-ink]:text-light-ink [&_.bg-paper-2]:bg-light-2">
            <InteriorSelector interiors={model.interiors} modelName={model.name} />
          </div>
        }
      >
        {model.comfort.note ? <p className="-mt-6 text-[var(--text-xs)] text-light-muted">{model.comfort.note}</p> : null}
      </FeatureSection>

      <FeatureSection id="tecnologia" title={model.tech.title} body={model.tech.body} items={model.tech.items} />
      <SafetySection model={model} />
      {model.slug === "z20" ? <EnergySection /> : <Energy08 />}
      <VersionsSection model={model} />
      <Gallery model={model} />
      <SpecsSection model={model} />
      {model.slug === "z20" ? (
        <ClosingHero
          model="z20"
          eyebrow="Lynk & Co Z20"
          title="No solo lo imagines. Condúcelo."
          body="Hay experiencias que no se explican. Se sienten."
          image="/media/z20/closing-side.webp"
          imageSmall="/media/z20/closing-side-m.webp"
          alt="Lynk & Co Z20 gris de perfil frente a una fachada contemporánea al atardecer"
        />
      ) : (
        <ClosingHero
          model="08"
          align="left"
          eyebrow="Lynk & Co 08"
          title="No solo lo imagines. Condúcelo."
          body="Hay experiencias que no se explican. Se sienten."
          image="/media/08/closing-garage.webp"
          imageSmall="/media/08/closing-garage-m.webp"
          alt="Lynk & Co 08 blanco bajo una galería de hormigón, con un lago al atardecer de fondo"
        />
      )}
    </>
  );
}
