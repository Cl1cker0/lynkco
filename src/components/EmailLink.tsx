"use client";
import { track } from "@/lib/track";
import { site } from "@/content/site";

// Enlace al correo de contacto con medición del clic (igual que WhatsApp).
export function EmailLink({ source, className, children }: { source: string; className?: string; children?: React.ReactNode }) {
  return (
    <a href={`mailto:${site.email}`} className={className} onClick={() => track("email_click", { location: source })}>
      {children ?? site.email}
    </a>
  );
}
