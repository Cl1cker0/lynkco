import "server-only";
import crypto from "node:crypto";
import type { Perfil } from "./constants";
import { unstable_rethrow } from "next/navigation";

// Acceso del servidor a Supabase y verificación de sesión para las rutas del CRM.
const SB = process.env.SUPABASE_URL || "http://127.0.0.1:8000";
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const ANON = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function sb<T = unknown>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
  const res = await fetch(`${SB}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: SERVICE,
      Authorization: `Bearer ${SERVICE}`,
      "Content-Type": "application/json",
      ...(init.prefer ? { Prefer: init.prefer } : {}),
      ...(init.headers || {}),
    },
    signal: init.signal ?? AbortSignal.timeout(8000),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new HttpError(res.status >= 500 ? 502 : res.status, `supabase ${res.status}: ${text.slice(0, 200)}`);
  return (text ? JSON.parse(text) : null) as T;
}

export async function authAdmin<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${SB}/auth/v1/admin/${path}`, {
    ...init,
    headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(init.headers || {}) },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpError(res.status === 422 ? 409 : 400, j?.msg || j?.message || j?.error_description || "Error de autenticación");
  return j as T;
}

// Caché corta de sesiones verificadas (evita consultar Supabase en cada petición del correo).
const sessions = new Map<string, { perfil: Perfil; until: number }>();

export async function requireUser(req: Request, opts: { admin?: boolean } = {}): Promise<Perfil> {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) throw new HttpError(401, "Sesión requerida");
  const key = crypto.createHash("sha256").update(token).digest("hex");
  const hit = sessions.get(key);
  let perfil: Perfil;
  if (hit && hit.until > Date.now()) {
    perfil = hit.perfil;
  } else {
    const res = await fetch(`${SB}/auth/v1/user`, {
      headers: { apikey: ANON, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) throw new HttpError(401, "Sesión vencida");
    const user = (await res.json()) as { id: string };
    const rows = await sb<Perfil[]>(`perfiles?id=eq.${user.id}&select=*`);
    if (!rows[0] || !rows[0].activo) throw new HttpError(403, "Usuario sin acceso");
    perfil = rows[0];
    sessions.set(key, { perfil, until: Date.now() + 60_000 });
    if (sessions.size > 500) for (const [k, v] of sessions) if (v.until < Date.now()) sessions.delete(k);
  }
  if (opts.admin && perfil.rol !== "admin") throw new HttpError(403, "Solo administradores");
  return perfil;
}

export function forgetSessions() {
  sessions.clear();
}

export function fail(e: unknown) {
  unstable_rethrow(e); // señales internas de Next (p. ej. al prerenderizar) no son errores
  if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
  console.error("crm:", e);
  return Response.json({ error: "Error interno. Intenta de nuevo." }, { status: 500 });
}

// ===== Credenciales de buzones (AES-256-GCM con MAIL_KEY) =====
const key = () => {
  const k = process.env.MAIL_KEY;
  if (!k) throw new HttpError(503, "Correo no configurado");
  return Buffer.from(k, "base64");
};

export function encrypt(text: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64");
}

export function decrypt(b64: string) {
  const raw = Buffer.from(b64, "base64");
  const d = crypto.createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  d.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8");
}

export type Buzon = { direccion: string; nombre: string };

export async function buzonesDe(perfil: Perfil): Promise<Buzon[]> {
  const rows = await sb<{ direccion: string; buzones: { nombre: string } }[]>(
    `buzon_accesos?perfil_id=eq.${perfil.id}&select=direccion,buzones(nombre)&order=direccion`,
  );
  return rows.map((r) => ({ direccion: r.direccion, nombre: r.buzones?.nombre ?? r.direccion }));
}

export async function credencialesBuzon(perfil: Perfil, direccion: string) {
  const ok = (await buzonesDe(perfil)).some((b) => b.direccion === direccion);
  if (!ok) throw new HttpError(403, "Sin acceso a este buzón");
  const rows = await sb<{ direccion: string; nombre: string; clave_cifrada: string }[]>(
    `buzones?direccion=eq.${encodeURIComponent(direccion)}&select=*`,
  );
  if (!rows[0]) throw new HttpError(404, "Buzón no encontrado");
  return { user: rows[0].direccion, pass: decrypt(rows[0].clave_cifrada), nombre: rows[0].nombre };
}
