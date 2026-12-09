"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente de Supabase del navegador (sesión del CRM) y llamadas a la API propia del CRM.
let client: SupabaseClient | null = null;

export function supa(): SupabaseClient {
  if (!client) {
    // Supabase limpia el hash al leer la sesión: guardamos antes que es un enlace de recuperación.
    try {
      if (typeof window !== "undefined" && /type=recovery/.test(window.location.hash)) sessionStorage.setItem("lk-recovery", "1");
    } catch {}
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://supabase.lynkco.bo", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "", {
      auth: { storageKey: "lk-crm-auth", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      realtime: { params: { eventsPerSecond: 10 } },
    });
  }
  return client;
}

// En crm.lynkco.bo las rutas van sin prefijo; en el dominio local de pruebas (/crm/...) también.
export function crmBase() {
  if (typeof window === "undefined") return "";
  return window.location.hostname.startsWith("crm.") ? "" : "/crm";
}

export async function token() {
  const { data } = await supa().auth.getSession();
  return data.session?.access_token || "";
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const t = await token();
  const res = await fetch(`${crmBase()}/api/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${t}`, ...(init.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}), ...(init.headers || {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    // Sesión cerrada en el servidor (p. ej. cambio de contraseña en otro equipo): volver al ingreso.
    if (res.status === 401) supa().auth.signOut({ scope: "local" }).catch(() => {});
    const j = await res.json().catch(() => ({}));
    throw new ApiError(res.status, j.error || "No se pudo completar la acción");
  }
  const type = res.headers.get("content-type") || "";
  return (type.includes("json") ? res.json() : res.blob()) as Promise<T>;
}

export const fmtDate = (d: string | Date, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" }) =>
  new Date(d).toLocaleString("es-BO", { timeZone: "America/La_Paz", ...opts });

export function timeAgo(d: string | Date) {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 45) return "ahora";
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  if (s < 86400 * 7) return `hace ${Math.round(s / 86400)} d`;
  return fmtDate(d, { day: "numeric", month: "short" });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[\p{L}]/u.test(w) && !/^(&|y|de|del|la)$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export const waLink = (cel?: string | null, text = "") => {
  const n = (cel || "").replace(/\D/g, "").replace(/^591/, "");
  return n ? `https://wa.me/591${n}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "";
};

// Cambia la contraseña (CRM + correo). El servidor cierra todas las sesiones de la cuenta por
// seguridad; este dispositivo vuelve a entrar solo con la contraseña nueva para no sacarte.
export async function changePassword(password: string) {
  const { data } = await supa().auth.getSession();
  const email = data.session?.user.email;
  await api("password", { method: "POST", body: JSON.stringify({ password }) });
  if (email) {
    const { error } = await supa().auth.signInWithPassword({ email, password });
    if (error) throw new Error("Contraseña cambiada. Vuelve a ingresar con la nueva.");
  }
}
