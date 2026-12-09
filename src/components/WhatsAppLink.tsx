"use client";

import { whatsappHref } from "@/content/site";
import { track } from "@/lib/track";

// Enlace a WhatsApp con el mensaje del contexto y su evento de medición.
export function WhatsAppLink({ message, source, className, children }: { message: string; source: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => track("whatsapp_click", { location: source })}
    >
      {children}
    </a>
  );
}
