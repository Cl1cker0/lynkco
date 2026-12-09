// Eventos de conversión para Google Analytics 4 y Meta Pixel.
// quote_submit / test_drive_submit -> Meta "Lead"; whatsapp_click -> Meta "Contact".
type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const META_MAP: Record<string, string> = {
  quote_submit: "Lead",
  test_drive_submit: "Lead",
  whatsapp_click: "Contact",
};

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const eventId = `${event}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  window.gtag?.("event", event, { ...params, event_id: eventId });
  const meta = META_MAP[event];
  if (meta) window.fbq?.("track", meta, params, { eventID: eventId });
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];

// Guarda el origen de la visita (primer y último toque) para enviarlo con cada formulario.
export function captureUtm() {
  if (typeof window === "undefined") return;
  try {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    UTM_KEYS.forEach((k) => {
      const v = q.get(k);
      if (v) found[k] = v;
    });
    if (Object.keys(found).length) {
      if (!localStorage.getItem("lk_first_touch")) localStorage.setItem("lk_first_touch", JSON.stringify(found));
      localStorage.setItem("lk_last_touch", JSON.stringify(found));
    }
    if (!localStorage.getItem("lk_landing")) localStorage.setItem("lk_landing", window.location.pathname);
    const ref = document.referrer;
    if (ref && !ref.includes(window.location.host) && !localStorage.getItem("lk_ref")) localStorage.setItem("lk_ref", ref);
  } catch {
    /* almacenamiento bloqueado: seguimos sin UTM */
  }
}

export function readAttribution(): Record<string, string> {
  try {
    const last = JSON.parse(localStorage.getItem("lk_last_touch") || "{}");
    const first = JSON.parse(localStorage.getItem("lk_first_touch") || "{}");
    return {
      ...last,
      first_touch: Object.values(first).join(" / "),
      landing: localStorage.getItem("lk_landing") || "",
      referrer: localStorage.getItem("lk_ref") || document.referrer || "",
    };
  } catch {
    return {};
  }
}
