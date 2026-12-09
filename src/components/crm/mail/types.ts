// Tipos y utilidades del correo del CRM.

export type Addr = { name: string; address: string };
export type Folder = { path: string; name: string; key: string; total: number; unseen: number };
export type Summary = {
  uid: number;
  subject: string;
  from: Addr[];
  to: Addr[];
  date: string;
  seen: boolean;
  flagged: boolean;
  answered: boolean;
  attachment: boolean;
  preview: string;
  size: number;
};
export type Full = {
  uid: number;
  subject: string;
  from: Addr[];
  to: Addr[];
  cc: Addr[];
  replyTo: Addr[];
  date: string;
  messageId: string;
  references: string[];
  html: string;
  text: string;
  remoteImages: number;
  flagged: boolean;
  attachments: { i: number; filename: string; contentType: string; size: number }[];
};
export type Page = { total: number; page: number; size: number; items: Summary[] };

export const FOLDER_ICON: Record<string, string> = {
  inbox: "inbox",
  sent: "sent",
  drafts: "draft",
  archive: "archive",
  junk: "spam",
  trash: "trash",
  custom: "folder",
};

const PALETTE = ["#13f8c7", "#9ab8ff", "#ffc773", "#ff8fa3", "#b9a6ff", "#7fe0a7", "#ffd6a0", "#8fd3ff"];
export function colorFor(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export const who = (a?: Addr) => (a ? a.name || a.address.split("@")[0] : "Desconocido");

export function listDate(d: string) {
  const x = new Date(d);
  const now = new Date();
  const tz = { timeZone: "America/La_Paz" } as const;
  const day = (y: Date) => y.toLocaleDateString("es-BO", tz);
  if (day(x) === day(now)) return x.toLocaleTimeString("es-BO", { ...tz, hour: "2-digit", minute: "2-digit" });
  const yest = new Date(now.getTime() - 86400000);
  if (day(x) === day(yest)) return "Ayer";
  if (x.getFullYear() === now.getFullYear()) return x.toLocaleDateString("es-BO", { ...tz, day: "numeric", month: "short" });
  return x.toLocaleDateString("es-BO", { ...tz, day: "2-digit", month: "2-digit", year: "2-digit" });
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function textToHtml(t: string) {
  return esc(t)
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/\n/g, "<br>");
}

export function fmtSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export const isEmail = (s: string) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(s.trim());
