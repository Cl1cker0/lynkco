import type { Metadata } from "next";
import { share } from "@/lib/og";
import { FormPage } from "@/components/forms/FormPage";

export const metadata: Metadata = {
  title: "Cotizar ahora",
  description: "Pide tu cotización personalizada del Lynk & Co Z20 o del 08. Un asesor de General Automotors te contacta por WhatsApp.",
  alternates: { canonical: "/cotizar" },
  ...share("/cotizar", "home", "Cotiza tu Lynk & Co | Lynk & Co Bolivia", "Pide tu cotización personalizada del Lynk & Co Z20 o del 08, sin compromiso. Un asesor de General Automotors te contacta."),
};

export default function Page() {
  return (
    <FormPage
      kind="cotizacion"
      title="Cotiza tu Lynk & Co."
      intro="Solicita tu cotización personalizada, sin compromiso."
    />
  );
}
