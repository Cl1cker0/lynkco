import type { Metadata } from "next";
import { CrmApp } from "@/components/crm/CrmApp";
import "./crm.css";
import "./mail.css";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "CRM · Lynk & Co Bolivia", template: "%s · CRM Lynk & Co" },
  description: "CRM del equipo Lynk & Co Bolivia",
  robots: { index: false, follow: false },
  openGraph: null,
  twitter: null,
};

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return <CrmApp>{children}</CrmApp>;
}
