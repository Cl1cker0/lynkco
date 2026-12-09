"use client";

import { usePathname } from "next/navigation";
import { whatsappHref } from "@/content/site";
import { track } from "@/lib/track";

export const WA_ICON = (
  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
);

function messageFor(path: string) {
  if (path.startsWith("/z20")) return "Hola, me interesa el Lynk & Co Z20. ¿Me pueden dar más información?";
  if (path.startsWith("/08")) return "Hola, me interesa el Lynk & Co 08. ¿Me pueden dar más información?";
  if (path.startsWith("/test-drive")) return "Hola, quiero agendar un test drive de Lynk & Co.";
  if (path.startsWith("/showrooms")) return "Hola, quiero visitar un showroom de Lynk & Co.";
  return "Hola, quiero más información sobre Lynk & Co en Bolivia.";
}

export function WhatsAppFab() {
  const pathname = usePathname();
  const href = whatsappHref(messageFor(pathname));
  return (
    <aside aria-label="Contacto por WhatsApp">
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      onClick={() => track("whatsapp_click", { location: "flotante", page: pathname })}
      className="fixed bottom-5 right-5 z-[200] flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white transition-transform duration-[var(--dur-micro)] hover:-translate-y-px active:translate-y-px md:bottom-7 md:right-7"
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{WA_ICON}</svg>
    </a>
    </aside>
  );
}
