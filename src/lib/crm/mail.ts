import "server-only";
import { ImapFlow, type FetchMessageObject, type MessageStructureObject } from "imapflow";
import { simpleParser, type AddressObject } from "mailparser";
import nodemailer from "nodemailer";
import MailComposer from "nodemailer/lib/mail-composer";
import sanitizeHtml from "sanitize-html";
import { HttpError } from "./server";

// Cliente de correo del CRM sobre IMAP (lectura) y SMTP de envío (Mox, en el mismo servidor).
const HOST = process.env.MAIL_IMAP_HOST || "127.0.0.1";
const IMAP_PORT = Number(process.env.MAIL_IMAP_PORT || 1143);
const SMTP_PORT = Number(process.env.MAIL_SMTP_PORT || 1587);

export type Cred = { user: string; pass: string; nombre?: string };

// contacto@ es un alias de Mox que entrega en varios buzones, y los alias no pueden iniciar sesión:
// se entra con la dirección propia del buzón y se sigue enviando como contacto@.
const LOGIN: Record<string, string> = { "contacto@lynkco.bo": "buzon-contacto@lynkco.bo" };
const loginDe = (user: string) => LOGIN[user.toLowerCase()] ?? user;

// ===== Conexiones IMAP reutilizadas por buzón =====
type Slot = { client: ImapFlow; last: number; ready: Promise<ImapFlow> };
const pool = new Map<string, Slot>();

function connect(cred: Cred): Slot {
  const client = new ImapFlow({
    host: HOST,
    port: IMAP_PORT,
    secure: false,
    doSTARTTLS: false,
    auth: { user: loginDe(cred.user), pass: cred.pass },
    logger: false,
    disableAutoIdle: true,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 120000,
  });
  const slot: Slot = { client, last: Date.now(), ready: client.connect().then(() => client) };
  client.on("close", () => pool.get(cred.user) === slot && pool.delete(cred.user));
  client.on("error", () => pool.get(cred.user) === slot && pool.delete(cred.user));
  slot.ready.catch(() => pool.delete(cred.user));
  pool.set(cred.user, slot);
  return slot;
}

async function imap(cred: Cred): Promise<ImapFlow> {
  let slot = pool.get(cred.user);
  if (slot && slot.client.usable === false && Date.now() - slot.last > 10000) {
    pool.delete(cred.user);
    slot = undefined;
  }
  if (!slot) slot = connect(cred);
  slot.last = Date.now();
  try {
    return await slot.ready;
  } catch {
    pool.delete(cred.user);
    throw new HttpError(502, "No se pudo conectar al correo");
  }
}

setInterval(() => {
  for (const [k, s] of pool) if (Date.now() - s.last > 5 * 60_000) {
    pool.delete(k);
    s.client.logout().catch(() => s.client.close());
  }
}, 60_000).unref?.();

async function withBox<T>(cred: Cred, path: string, fn: (c: ImapFlow) => Promise<T>, retry = true): Promise<T> {
  const c = await imap(cred);
  let lock;
  try {
    lock = await c.getMailboxLock(path);
  } catch (e) {
    pool.delete(cred.user);
    if (retry) return withBox(cred, path, fn, false);
    throw e instanceof HttpError ? e : new HttpError(404, "Carpeta no encontrada");
  }
  try {
    // La conexión se reutiliza y no queda en IDLE: NOOP trae los EXISTS/EXPUNGE pendientes
    // para que el conteo y la lista incluyan los correos que llegaron desde la última vez.
    await c.noop().catch(() => {});
    return await fn(c);
  } finally {
    lock.release();
  }
}

// ===== Carpetas =====
const SPECIAL: Record<string, { label: string; order: number; key: string }> = {
  "\\Inbox": { label: "Bandeja de entrada", order: 0, key: "inbox" },
  "\\Sent": { label: "Enviados", order: 2, key: "sent" },
  "\\Drafts": { label: "Borradores", order: 3, key: "drafts" },
  "\\Archive": { label: "Archivo", order: 4, key: "archive" },
  "\\Junk": { label: "Spam", order: 5, key: "junk" },
  "\\Trash": { label: "Papelera", order: 6, key: "trash" },
};
const HIDDEN = /^(postmaster|dmarc|tlsrpt)$/i;

export type Folder = { path: string; name: string; key: string; total: number; unseen: number };

export async function folders(cred: Cred): Promise<Folder[]> {
  const c = await imap(cred);
  const list = await c.list({ statusQuery: { messages: true, unseen: true } });
  return list
    .filter((m) => !m.flags?.has("\\Noselect") && !HIDDEN.test(m.path))
    .map((m) => {
      const sp = m.specialUse ? SPECIAL[m.specialUse] : m.path.toUpperCase() === "INBOX" ? SPECIAL["\\Inbox"] : undefined;
      const name = sp?.label ?? (m.path === "Rejects" ? "Rechazados" : m.name);
      return { path: m.path, name, key: sp?.key ?? "custom", total: m.status?.messages ?? 0, unseen: m.status?.unseen ?? 0, order: sp?.order ?? 10 };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map(({ order: _o, ...f }) => (void _o, f));
}

async function specialPath(c: ImapFlow, key: string): Promise<string> {
  if (key === "inbox") return "INBOX";
  const list = await c.list();
  const want = Object.entries(SPECIAL).find(([, v]) => v.key === key)?.[0];
  const hit = list.find((m) => m.specialUse === want);
  if (hit) return hit.path;
  const fallback: Record<string, string> = { sent: "Sent", archive: "Archive", trash: "Trash", junk: "Junk", drafts: "Drafts" };
  return fallback[key] ?? "INBOX";
}

// ===== Lista de mensajes =====
type Addr = { name: string; address: string };
const addrs = (list?: { name?: string; address?: string }[]): Addr[] =>
  (list || []).map((a) => ({ name: a.name || "", address: (a.address || "").toLowerCase() }));

function hasAttachment(s?: MessageStructureObject): boolean {
  if (!s) return false;
  if (s.disposition === "attachment") return true;
  return (s.childNodes || []).some(hasAttachment);
}

function textPart(s?: MessageStructureObject): MessageStructureObject | undefined {
  if (!s) return;
  // Sin Content-Type (Mox informa "/") equivale a text/plain.
  if (!s.childNodes?.length) return (/^text\/(plain|html)$/i.test(s.type) || !s.type || s.type === "/") && s.disposition !== "attachment" ? s : undefined;
  const kids = s.childNodes.map(textPart).filter(Boolean) as MessageStructureObject[];
  return kids.find((k) => /plain/i.test(k.type)) ?? kids[0];
}

function decodeQP(s: string) {
  const bytes: number[] = [];
  const t = s.replace(/=\r?\n/g, "");
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "=" && /^[0-9A-F]{2}$/i.test(t.slice(i + 1, i + 3))) {
      bytes.push(parseInt(t.slice(i + 1, i + 3), 16));
      i += 2;
    } else bytes.push(t.charCodeAt(i) & 0xff);
  }
  return Buffer.from(bytes);
}

function previewOf(part: MessageStructureObject, raw?: Buffer): string {
  if (!raw) return "";
  const enc = (part.encoding || "").toLowerCase();
  let buf = raw;
  if (enc === "base64") buf = Buffer.from(raw.toString("latin1").replace(/\s+/g, ""), "base64");
  else if (enc === "quoted-printable") buf = decodeQP(raw.toString("latin1"));
  let text: string;
  try {
    text = new TextDecoder(part.parameters?.charset || "utf-8").decode(buf);
  } catch {
    text = buf.toString("utf8");
  }
  if (/html/i.test(part.type))
    text = text.replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, " ");
  return text
    .split(/\r?\n/)
    .filter((l) => !/^\s*>/.test(l))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

export type MessageSummary = {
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

function summary(m: FetchMessageObject): MessageSummary {
  const part = textPart(m.bodyStructure);
  const raw = part && m.bodyParts?.get(part.part || "1");
  return {
    uid: m.uid,
    subject: m.envelope?.subject || "(sin asunto)",
    from: addrs(m.envelope?.from),
    to: addrs(m.envelope?.to),
    date: (m.envelope?.date || m.internalDate || new Date()).toString(),
    seen: m.flags?.has("\\Seen") ?? false,
    flagged: m.flags?.has("\\Flagged") ?? false,
    answered: m.flags?.has("\\Answered") ?? false,
    attachment: hasAttachment(m.bodyStructure),
    preview: part ? previewOf(part, raw) : "",
    size: m.size || 0,
  };
}

export async function messages(cred: Cred, path: string, opts: { page?: number; size?: number; q?: string; unread?: boolean }) {
  const size = Math.min(opts.size || 40, 100);
  const page = Math.max(0, opts.page || 0);
  return withBox(cred, path, async (c) => {
    const exists = typeof c.mailbox === "object" ? c.mailbox.exists : 0;
    let uids: number[] | null = null;
    if (opts.q || opts.unread) {
      const q = opts.q?.trim();
      const query: Record<string, unknown> = q ? { or: [{ subject: q }, { from: q }, { to: q }, { body: q }] } : {};
      if (opts.unread) query.seen = false;
      const found = (await c.search(query, { uid: true })) || [];
      uids = (found as number[]).sort((a, b) => b - a);
    }
    const total = uids ? uids.length : exists;
    if (!total) return { total: 0, page, size, items: [] as MessageSummary[] };
    let range: string;
    let byUid = false;
    if (uids) {
      const slice = uids.slice(page * size, page * size + size);
      if (!slice.length) return { total, page, size, items: [] };
      range = slice.join(",");
      byUid = true;
    } else {
      const end = exists - page * size;
      if (end < 1) return { total, page, size, items: [] };
      range = `${Math.max(1, end - size + 1)}:${end}`;
    }
    // Primero estructura y sobre; luego el texto para la vista previa, solo de la parte necesaria.
    const metas = await c.fetchAll(range, { uid: true, flags: true, envelope: true, bodyStructure: true, internalDate: true, size: true }, { uid: byUid });
    const byPart = new Map<string, number[]>();
    for (const m of metas) {
      const p = textPart(m.bodyStructure)?.part || "1";
      byPart.set(p, [...(byPart.get(p) || []), m.uid]);
    }
    const bodies = new Map<number, Buffer>();
    for (const [p, list] of byPart) {
      for await (const m of c.fetch(list.join(","), { uid: true, bodyParts: [{ key: p, maxLength: 3000 }] }, { uid: true })) {
        const b = m.bodyParts?.get(p) || [...(m.bodyParts?.values() || [])][0];
        if (b) bodies.set(m.uid, b);
      }
    }
    const items = metas
      .map((m) => {
        const part = textPart(m.bodyStructure)?.part || "1";
        const parts = new Map(m.bodyParts || []);
        const b = bodies.get(m.uid);
        if (b) parts.set(part, b);
        return summary({ ...m, bodyParts: parts } as FetchMessageObject);
      })
      .sort((a, b) => b.uid - a.uid);
    return { total, page, size, items };
  });
}

// ===== Mensaje completo =====
const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "span", "font", "center", "h1", "h2", "u", "s", "small", "big", "style"]),
  allowedAttributes: {
    "*": ["style", "align", "valign", "width", "height", "bgcolor", "color", "dir", "class", "border", "cellpadding", "cellspacing", "colspan", "rowspan"],
    a: ["href", "name", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "data-src"],
    font: ["face", "size", "color"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel", "data", "cid"],
  allowVulnerableTags: true,
  transformTags: {
    a: (tag, attribs) => ({ tagName: "a", attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" } }),
  },
};

const one = (a?: AddressObject | AddressObject[]): Addr[] =>
  (Array.isArray(a) ? a : a ? [a] : []).flatMap((x) => x.value.map((v) => ({ name: v.name || "", address: (v.address || "").toLowerCase() })));

export async function message(cred: Cred, path: string, uid: number, opts: { images?: boolean; markSeen?: boolean } = {}) {
  return withBox(cred, path, async (c) => {
    const m = await c.fetchOne(String(uid), { uid: true, source: true, flags: true }, { uid: true });
    if (!m || !m.source) throw new HttpError(404, "Mensaje no encontrado");
    const p = await simpleParser(m.source);
    if (opts.markSeen !== false && !m.flags?.has("\\Seen")) await c.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true });
    let html = p.html ? sanitizeHtml(p.html, SANITIZE) : "";
    // Imágenes incrustadas (cid:) como data URL; las remotas quedan bloqueadas hasta que el usuario las permita.
    const inline = new Map(p.attachments.filter((a) => a.cid && a.size < 3_000_000).map((a) => [a.cid!, `data:${a.contentType};base64,${a.content.toString("base64")}`]));
    html = html.replace(/src="cid:([^"]+)"/gi, (_x, cid) => `src="${inline.get(cid) ?? ""}"`);
    let remote = 0;
    if (!opts.images)
      html = html.replace(/<img([^>]*?)\ssrc="(https?:[^"]+)"/gi, (_x, pre, src) => {
        remote++;
        return `<img${pre} data-src="${src}" src=""`;
      });
    return {
      uid,
      subject: p.subject || "(sin asunto)",
      from: one(p.from),
      to: one(p.to),
      cc: one(p.cc),
      replyTo: one(p.replyTo),
      date: (p.date || new Date()).toISOString(),
      messageId: p.messageId || "",
      references: Array.isArray(p.references) ? p.references : p.references ? [p.references] : [],
      html,
      text: p.text || "",
      remoteImages: remote,
      flagged: m.flags?.has("\\Flagged") ?? false,
      attachments: p.attachments
        .map((a, i) => ({ i, filename: a.filename || `adjunto-${i + 1}`, contentType: a.contentType, size: a.size, inline: !!a.cid && a.contentDisposition === "inline" }))
        .filter((a) => !a.inline),
    };
  });
}

export async function attachment(cred: Cred, path: string, uid: number, index: number) {
  return withBox(cred, path, async (c) => {
    const m = await c.fetchOne(String(uid), { uid: true, source: true }, { uid: true });
    if (!m || !m.source) throw new HttpError(404, "Mensaje no encontrado");
    const p = await simpleParser(m.source);
    const a = p.attachments[index];
    if (!a) throw new HttpError(404, "Adjunto no encontrado");
    return { filename: a.filename || `adjunto-${index + 1}`, contentType: a.contentType || "application/octet-stream", content: a.content };
  });
}

// ===== Acciones =====
export async function setFlags(cred: Cred, path: string, uids: number[], flag: "seen" | "flagged", on: boolean) {
  const f = flag === "seen" ? "\\Seen" : "\\Flagged";
  return withBox(cred, path, (c) => (on ? c.messageFlagsAdd(uids.join(","), [f], { uid: true }) : c.messageFlagsRemove(uids.join(","), [f], { uid: true })));
}

export async function move(cred: Cred, path: string, uids: number[], to: string) {
  const c0 = await imap(cred);
  const dest = ["inbox", "archive", "trash", "junk"].includes(to) ? await specialPath(c0, to) : to;
  const trash = await specialPath(c0, "trash");
  return withBox(cred, path, async (c) => {
    // Desde la papelera, "eliminar" borra definitivamente.
    if (to === "trash" && path === trash) return c.messageDelete(uids.join(","), { uid: true });
    if (to === "junk") await c.messageFlagsAdd(uids.join(","), ["$Junk"], { uid: true }).catch(() => false);
    if (to === "inbox" && path === (await specialPath(c, "junk"))) await c.messageFlagsAdd(uids.join(","), ["$NotJunk"], { uid: true }).catch(() => false);
    return c.messageMove(uids.join(","), dest, { uid: true });
  });
}

export async function unseenInbox(cred: Cred) {
  const c = await imap(cred);
  const s = await c.status("INBOX", { unseen: true, messages: true, uidNext: true });
  return { unseen: s ? s.unseen ?? 0 : 0, uidNext: s ? s.uidNext ?? 0 : 0 };
}

// ===== Envío =====
export type Outgoing = {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text: string;
  inReplyTo?: string;
  references?: string[];
  attachments?: { filename: string; contentType: string; content: Buffer }[];
  replyUid?: number;
  replyPath?: string;
};

export async function send(cred: Cred, msg: Outgoing) {
  const from = { name: cred.nombre || "", address: cred.user };
  const mail = new MailComposer({
    from,
    to: msg.to,
    cc: msg.cc,
    bcc: msg.bcc,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
    inReplyTo: msg.inReplyTo,
    references: msg.references,
    attachments: msg.attachments,
    headers: { "X-Mailer": "Lynk & Co CRM" },
  });
  const raw = await mail.compile().build();
  const transport = nodemailer.createTransport({
    host: HOST,
    port: SMTP_PORT,
    secure: false,
    ignoreTLS: true,
    auth: { user: loginDe(cred.user), pass: cred.pass },
    connectionTimeout: 8000,
  });
  const envelope = { from: cred.user, to: [...msg.to, ...(msg.cc || []), ...(msg.bcc || [])] };
  await transport.sendMail({ envelope, raw });
  // Copia en Enviados y marca el original como respondido.
  try {
    const c = await imap(cred);
    await c.append(await specialPath(c, "sent"), raw, ["\\Seen"]);
    if (msg.replyUid && msg.replyPath) await withBox(cred, msg.replyPath, (x) => x.messageFlagsAdd(String(msg.replyUid), ["\\Answered"], { uid: true }));
  } catch (e) {
    console.error("crm mail: no se pudo guardar en Enviados", e);
  }
  return { ok: true };
}

// Notificaciones del sistema (nuevo lead) desde notificaciones@lynkco.bo.
export async function sendSystem(to: string[], subject: string, html: string, text: string, replyTo?: string) {
  const user = process.env.NOTIFY_FROM;
  const pass = process.env.NOTIFY_PASS;
  if (!user || !pass) return false;
  const transport = nodemailer.createTransport({ host: HOST, port: SMTP_PORT, secure: false, ignoreTLS: true, auth: { user, pass }, connectionTimeout: 8000 });
  await transport.sendMail({ from: { name: "Lynk & Co CRM", address: user }, to, subject, html, text, replyTo, headers: { "X-Mailer": "Lynk & Co CRM" } });
  return true;
}
