// Traduce los datos de atribución (UTM, gclid, fbclid, referrer) a una fuente de marketing legible.

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};

const SOCIAL: [RegExp, string][] = [
  [/(^|\.)facebook\.com$|^fb\.|(^|\.)fb\.com$|^m\.facebook/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "YouTube"],
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, "LinkedIn"],
  [/(^|\.)whatsapp\.com$|^wa\.me$|^l\.wl\.co$/, "WhatsApp"],
  [/(^|\.)t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, "X (Twitter)"],
];

const SOURCE_NAMES: Record<string, string> = {
  google: "Google",
  facebook: "Facebook",
  fb: "Facebook",
  instagram: "Instagram",
  ig: "Instagram",
  meta: "Meta",
  tiktok: "TikTok",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  email: "Correo",
  newsletter: "Correo",
};

export function fuenteDe(o: Record<string, string | undefined>): string {
  const src = (o.utm_source || "").trim().toLowerCase();
  const med = (o.utm_medium || "").trim().toLowerCase();
  const paid = /cpc|ppc|paid|ads?|cpm|display|pago/.test(med);
  if (o.gclid) return "Google Ads";
  if (src) {
    const name = SOURCE_NAMES[src] ?? src.charAt(0).toUpperCase() + src.slice(1);
    if (o.fbclid || ((name === "Facebook" || name === "Instagram" || name === "Meta") && paid)) return `Meta Ads (${name === "Meta" ? "Facebook/Instagram" : name})`;
    if (name === "Google" && paid) return "Google Ads";
    if (name === "TikTok" && paid) return "TikTok Ads";
    return paid ? `${name} (pago)` : name;
  }
  if (o.fbclid) return "Meta Ads";
  const ref = host(o.referrer || "");
  if (ref && !/(^|\.)lynkco\.bo$/.test(ref)) {
    if (/(^|\.)google\./.test(ref)) return "Google (orgánico)";
    if (/(^|\.)bing\.com$|duckduckgo\.com$|search\.yahoo/.test(ref)) return "Buscadores (orgánico)";
    for (const [re, name] of SOCIAL) if (re.test(ref)) return name;
    return ref;
  }
  return "Directo";
}
