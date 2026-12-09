import { execFile } from "node:child_process";
import crypto from "node:crypto";
import { promisify } from "node:util";
import { authAdmin, encrypt, fail, forgetSessions, HttpError, requireUser, sb } from "@/lib/crm/server";
import type { Perfil } from "@/lib/crm/constants";

// Gestión del equipo (solo administradores): asesores, roles, accesos a buzones y buzones nuevos.
const run = promisify(execFile);
const MOX = process.env.MOX_BIN || "/home/mox/mox";
const COLORS = ["#13f8c7", "#9ab8ff", "#ffc773", "#ff8fa3", "#b9a6ff", "#7fe0a7", "#ffd6a0", "#8fd3ff"];
const genPass = () => crypto.randomBytes(18).toString("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);

async function createMailbox(localpart: string, nombre: string, pass: string) {
  const address = `${localpart}@lynkco.bo`;
  await run(/*turbopackIgnore: true*/ MOX, ["config", "account", "add", localpart, address], { cwd: "/home/mox", timeout: 15000 });
  const child = execFile(/*turbopackIgnore: true*/ MOX, ["setaccountpassword", localpart], { cwd: "/home/mox", timeout: 15000 });
  child.stdin?.end(`${pass}\n${pass}\n`);
  await new Promise<void>((ok, ko) => child.on("exit", (c) => (c === 0 ? ok() : ko(new Error("setaccountpassword " + c)))));
  await sb("buzones", { method: "POST", prefer: "resolution=merge-duplicates", body: JSON.stringify({ direccion: address, nombre, clave_cifrada: encrypt(pass) }) });
  return address;
}

export async function GET(req: Request) {
  try {
    await requireUser(req, { admin: true });
    const [perfiles, buzones, accesos, users] = await Promise.all([
      sb<Perfil[]>("perfiles?select=*&order=created_at"),
      sb<{ direccion: string; nombre: string }[]>("buzones?select=direccion,nombre&order=direccion"),
      sb<{ perfil_id: string; direccion: string }[]>("buzon_accesos?select=*"),
      authAdmin<{ users: { id: string; last_sign_in_at: string | null; banned_until?: string | null }[] }>("users?per_page=500"),
    ]);
    const last = new Map(users.users.map((u) => [u.id, u.last_sign_in_at]));
    return Response.json({
      buzones,
      equipo: perfiles.map((p) => ({ ...p, ultimo_ingreso: last.get(p.id) ?? null, buzones: accesos.filter((a) => a.perfil_id === p.id).map((a) => a.direccion) })),
    });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request) {
  try {
    await requireUser(req, { admin: true });
    const b = await req.json();
    const nombre = String(b.nombre || "").trim().slice(0, 80);
    const rol = b.rol === "admin" ? "admin" : "asesor";
    const telefono = String(b.telefono || "").trim().slice(0, 30) || null;
    const ciudad = String(b.ciudad || "").trim().slice(0, 40) || null;
    if (!nombre) throw new HttpError(400, "Escribe el nombre");
    let correo = String(b.correo || "").trim().toLowerCase();
    const buzones: string[] = Array.isArray(b.buzones) ? b.buzones.map(String) : [];
    const password = String(b.password || "") || genPass();
    if (password.length < 8) throw new HttpError(400, "La contraseña debe tener al menos 8 caracteres");
    if (b.crearBuzon) {
      const lp = String(b.localpart || "").trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9._-]{1,30}$/.test(lp)) throw new HttpError(400, "Dirección de correo inválida (solo letras, números, punto o guion)");
      correo = await createMailbox(lp, nombre, password).catch((e) => {
        throw new HttpError(409, /exists|already/i.test(String(e)) ? "Esa dirección ya existe" : "No se pudo crear el buzón");
      });
      buzones.push(correo);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw new HttpError(400, "Correo inválido");
    const user = await authAdmin<{ id: string }>("users", {
      method: "POST",
      body: JSON.stringify({ email: correo, password, email_confirm: true, user_metadata: { nombre } }),
    });
    const count = (await sb<unknown[]>("perfiles?select=id")).length;
    await sb("perfiles", { method: "POST", body: JSON.stringify({ id: user.id, nombre, correo, rol, telefono, ciudad, color: COLORS[count % COLORS.length] }) });
    const uniq = [...new Set(buzones)];
    if (uniq.length) await sb("buzon_accesos", { method: "POST", prefer: "resolution=ignore-duplicates", body: JSON.stringify(uniq.map((d) => ({ perfil_id: user.id, direccion: d }))) });
    return Response.json({ ok: true, id: user.id, correo, password });
  } catch (e) {
    return fail(e);
  }
}

export async function PATCH(req: Request) {
  try {
    const me = await requireUser(req, { admin: true });
    const b = await req.json();
    const id = String(b.id || "");
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new HttpError(400, "Usuario inválido");
    const patch: Record<string, unknown> = {};
    if (typeof b.nombre === "string" && b.nombre.trim()) patch.nombre = b.nombre.trim().slice(0, 80);
    if (b.rol === "admin" || b.rol === "asesor") patch.rol = b.rol;
    if (typeof b.activo === "boolean") patch.activo = b.activo;
    if (typeof b.telefono === "string") patch.telefono = b.telefono.trim().slice(0, 30) || null;
    if (typeof b.ciudad === "string") patch.ciudad = b.ciudad.trim().slice(0, 40) || null;
    if (id === me.id && (patch.rol === "asesor" || patch.activo === false)) throw new HttpError(400, "No puedes quitarte tu propio acceso de administrador");
    if (Object.keys(patch).length) await sb(`perfiles?id=eq.${id}`, { method: "PATCH", body: JSON.stringify(patch) });
    if (typeof b.activo === "boolean") await authAdmin(`users/${id}`, { method: "PUT", body: JSON.stringify({ ban_duration: b.activo ? "none" : "876000h" }) });
    let password: string | undefined;
    if (b.resetPassword) {
      password = genPass();
      await authAdmin(`users/${id}`, { method: "PUT", body: JSON.stringify({ password }) });
    }
    if (Array.isArray(b.buzones)) {
      await sb(`buzon_accesos?perfil_id=eq.${id}`, { method: "DELETE" });
      const uniq = [...new Set(b.buzones.map(String))];
      if (uniq.length) await sb("buzon_accesos", { method: "POST", body: JSON.stringify(uniq.map((d) => ({ perfil_id: id, direccion: d }))) });
    }
    forgetSessions();
    return Response.json({ ok: true, password });
  } catch (e) {
    return fail(e);
  }
}
