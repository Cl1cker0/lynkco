import type { Metadata } from "next";
import { share } from "@/lib/og";
import { ModelPage } from "@/components/model/ModelPage";
import { models } from "@/content/models";

export const metadata: Metadata = {
  title: "Lynk & Co Z20 100 % eléctrico",
  description: "Lynk & Co Z20 en Bolivia: SUV 100 % eléctrico, 430 Pro y 530 Pro, hasta 530 km de autonomía y carga rápida de 150 kW.",
  alternates: { canonical: "/z20" },
  ...share("/z20", "z20", "Lynk & Co Z20 | 100 % eléctrico en Bolivia", "SUV 100 % eléctrico con hasta 530 km de autonomía, 335 HP y 5 estrellas Euro NCAP. Cotiza o agenda tu test drive."),
};

export default function Page() {
  return <ModelPage model={models.z20} />;
}
