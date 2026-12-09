import type { Metadata } from "next";
import { share } from "@/lib/og";
import { HomeHero } from "@/components/home/HomeHero";
import { ModelsSplit } from "@/components/home/ModelsSplit";
import { PillarsSection } from "@/components/home/PillarsSection";
import { WarrantyBand } from "@/components/home/WarrantyBand";
import { SupportCities } from "@/components/home/SupportCities";
import { CloseBand } from "@/components/CloseBand";
import { WIP } from "@/lib/wip";
import { WipHomeRest } from "@/components/wip/Wip";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  ...share("/", "home", "Lynk & Co Bolivia | Lo extraordinario ha llegado", "Sitio oficial de Lynk & Co en Bolivia. Z20 100 % eléctrico y 08 híbrido enchufable, con el respaldo de General Automotors. Agenda tu test drive."),
};

export default function Home() {
  return (
    <>
      <HomeHero />
      <ModelsSplit />
      {WIP ? (
        <WipHomeRest />
      ) : (
        <>
          <PillarsSection />
          <WarrantyBand />
          <SupportCities />
          <CloseBand />
        </>
      )}
    </>
  );
}
