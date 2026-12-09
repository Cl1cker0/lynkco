import type { Metadata } from "next";
import { share } from "@/lib/og";
import { ModelPage } from "@/components/model/ModelPage";
import { models } from "@/content/models";

export const metadata: Metadata = {
  title: "Lynk & Co 08 híbrido enchufable",
  description: "Lynk & Co 08 en Bolivia: SUV híbrido enchufable de 408 CV, 160 Max y 230 Ultra, hasta 230 km eléctricos y 1.400 km en total (CLTC).",
  alternates: { canonical: "/08" },
  ...share("/08", "08", "Lynk & Co 08 | Híbrido enchufable en Bolivia", "SUV híbrido enchufable de 408 CV, hasta 1.400 km de autonomía total (CLTC) y 5 estrellas Euro NCAP. Cotiza o agenda tu test drive."),
};

export default function Page() {
  return <ModelPage model={models["08"]} />;
}
