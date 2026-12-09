import type { Metadata } from "next";
import { share } from "@/lib/og";
import { FormPage } from "@/components/forms/FormPage";

export const metadata: Metadata = {
  title: "Agendar test drive",
  description: "Agenda tu test drive del Lynk & Co Z20 o del 08 en Santa Cruz, La Paz, El Alto, Cochabamba o Potosí.",
  alternates: { canonical: "/test-drive" },
  ...share("/test-drive", "testdrive", "Agenda tu test drive | Lynk & Co Bolivia", "Maneja el Lynk & Co Z20 o el 08 en Santa Cruz, La Paz, El Alto o Cochabamba. Te confirmamos fecha y hora por WhatsApp."),
};

export default function Page() {
  return (
    <FormPage
      kind="test_drive"
      eyebrow="Experiencia Lynk & Co"
      title="Tu próxima experiencia comienza aquí."
      intro="Descubre lo extraordinario al volante."
    />
  );
}
