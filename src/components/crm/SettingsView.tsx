"use client";
import { useEffect, useState } from "react";
import { api, supa } from "@/lib/crm/client";
import { useCrm } from "./CrmApp";
import { PageHead } from "./Shell";
import { Avatar, Field, Icon, Spinner } from "./ui";

// Ajustes personales: perfil y firma, contraseña, avisos y configuración del correo en el teléfono.

type Setup = { usuario: string; clave: string; imap: { host: string; puerto: number; seguridad: string }; smtp: { host: string; puerto: number; seguridad: string } };

export function SettingsView() {
  const { perfil, buzones, prefs, setPrefs, toast, reloadMe } = useCrm();
  const [p, setP] = useState({ nombre: perfil.nombre, telefono: perfil.telefono || "", firma: perfil.firma || "" });
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ a: "", b: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [perm, setPerm] = useState<string>("default");

  useEffect(() => {
    if ("Notification" in window) setPerm(Notification.permission);
  }, [prefs.desktop]);

  async function saveProfile() {
    setSaving(true);
    const { error } = await supa().from("perfiles").update({ nombre: p.nombre.trim(), telefono: p.telefono.trim() || null, firma: p.firma.trim() || null }).eq("id", perfil.id);
    setSaving(false);
    if (error) return toast({ tone: "error", title: "No se pudo guardar", body: error.message });
    toast({ tone: "ok", title: "Perfil guardado" });
    reloadMe();
  }

  async function savePassword() {
    if (pw.a.length < 8) return toast({ tone: "error", title: "Mínimo 8 caracteres" });
    if (pw.a !== pw.b) return toast({ tone: "error", title: "Las contraseñas no coinciden" });
    setPwBusy(true);
    try {
      await api("password", { method: "POST", body: JSON.stringify({ password: pw.a }) });
    } catch (e) {
      setPwBusy(false);
      return toast({ tone: "error", title: "No se pudo cambiar", body: e instanceof Error ? e.message : undefined });
    }
    setPwBusy(false);
    setPw({ a: "", b: "" });
    toast({ tone: "ok", title: "Contraseña actualizada", body: "Usa la misma en el CRM y en tu correo (Outlook, Gmail, iPhone)." });
  }

  const defaultSig = `${perfil.nombre}\nLynk & Co Bolivia${perfil.telefono ? `\n${perfil.telefono}` : ""}\nlynkco.bo`;

  return (
    <div className="max-w-[920px]">
      <PageHead eyebrow={perfil.correo} title="Ajustes" />
      <div className="flex flex-col gap-4">
        <section className="crm-card p-5 md:p-7">
          <div className="flex items-center gap-4">
            <Avatar name={p.nombre || perfil.nombre} color={perfil.color} size={56} />
            <div>
              <h2 className="text-[length:var(--text-md)]">Tu perfil</h2>
              <p className="text-[length:var(--text-sm)] text-muted">{perfil.rol === "admin" ? "Administrador" : "Asesor de ventas"}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Nombre"><input className="crm-input" value={p.nombre} onChange={(e) => setP({ ...p, nombre: e.target.value })} /></Field>
            <Field label="Celular"><input className="crm-input" value={p.telefono} onChange={(e) => setP({ ...p, telefono: e.target.value })} /></Field>
            <div className="sm:col-span-2">
              <Field label="Firma de correo" hint="Se agrega sola al final de cada correo que envías desde el CRM.">
                <textarea className="crm-textarea" rows={4} value={p.firma} placeholder={defaultSig} onChange={(e) => setP({ ...p, firma: e.target.value })} />
              </Field>
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button className="crm-btn-sm primary" onClick={saveProfile} disabled={saving}>{saving ? <Spinner size={14} /> : "Guardar perfil"}</button>
          </div>
        </section>

        <section className="crm-card p-5 md:p-7">
          <h2 className="text-[length:var(--text-md)]">Avisos de leads nuevos</h2>
          <p className="mt-1 text-[length:var(--text-sm)] text-muted">Además del aviso en pantalla, cada lead nuevo llega por correo a contacto@lynkco.bo.</p>
          <div className="mt-5 flex flex-col divide-y divide-[var(--line-soft)]">
            <Toggle label="Sonido" desc="Una campanilla suave cuando entra un lead o un correo." on={prefs.sound} onChange={(v) => setPrefs({ ...prefs, sound: v })} />
            <Toggle
              label="Notificaciones del escritorio"
              desc={perm === "denied" ? "Bloqueadas por el navegador: actívalas desde el candado de la barra de direcciones." : "Aparecen aunque estés en otra pestaña o aplicación."}
              on={prefs.desktop && perm !== "denied"}
              onChange={async (v) => {
                if (v && "Notification" in window && Notification.permission === "default") setPerm(await Notification.requestPermission());
                setPrefs({ ...prefs, desktop: v });
              }}
            />
          </div>
        </section>

        <section className="crm-card p-5 md:p-7">
          <h2 className="text-[length:var(--text-md)]">Contraseña</h2>
          <p className="mt-1 text-[length:var(--text-sm)] text-muted">Es una sola: la usas para entrar al CRM y para tu correo en Outlook, Gmail o el iPhone. Al cambiarla aquí se cambia en todos lados.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <input className="crm-input" type="password" placeholder="Nueva contraseña" autoComplete="new-password" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} />
            <input className="crm-input" type="password" placeholder="Repite la contraseña" autoComplete="new-password" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} />
          </div>
          <div className="mt-5 flex justify-end">
            <button className="crm-btn-sm primary" onClick={savePassword} disabled={pwBusy || !pw.a}>{pwBusy ? <Spinner size={14} /> : "Cambiar contraseña"}</button>
          </div>
        </section>

        {buzones.length > 0 && (
          <section className="crm-card p-5 md:p-7">
            <h2 className="text-[length:var(--text-md)]">Correo en tu teléfono u Outlook</h2>
            <p className="mt-1 text-[length:var(--text-sm)] text-muted">Usa estos datos en Gmail, Outlook o el Mail del iPhone. Con la dirección y la contraseña, la mayoría de las apps se configuran solas.</p>
            <div className="mt-5 flex flex-col gap-3">
              {buzones.map((b) => <MailSetup key={b.direccion} box={b.direccion} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Toggle({ label, desc, on, onChange }: { label: string; desc: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 py-4">
      <span>
        <span className="block font-bold">{label}</span>
        <span className="block text-[length:var(--text-sm)] text-muted">{desc}</span>
      </span>
      <button
        role="switch"
        aria-checked={on}
        onClick={(e) => { e.preventDefault(); onChange(!on); }}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-[var(--color-accent)]" : "bg-[var(--color-rule)]"}`}
      >
        <span className={`absolute left-0 top-1 size-5 rounded-full bg-white shadow transition-transform duration-300 ${on ? "translate-x-6" : "translate-x-1"}`} />
      </button>
    </label>
  );
}

function MailSetup({ box }: { box: string }) {
  const [s, setS] = useState<Setup | null>(null);
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (open && !s) api<Setup>(`mail/setup?box=${encodeURIComponent(box)}`).then(setS).catch((e) => setErr(e.message));
  }, [open, s, box]);
  const copy = (t: string) => navigator.clipboard.writeText(t);
  return (
    <div className="rounded-xl border border-[var(--line-soft)]">
      <button className="flex w-full items-center gap-3 px-4 py-3.5" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Icon name="mail" size={17} className="text-[var(--color-accent)]" />
        <span className="flex-1 text-left font-bold">{box}</span>
        <Icon name="down" size={16} className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-[var(--line-soft)] px-4 py-4 text-[length:var(--text-sm)]">
          {err ? <p className="text-[var(--color-error)]">{err}</p> : !s ? <Spinner /> : (
            <dl className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2.5">
              {[
                ["Usuario", s.usuario],
                ["Contraseña", show ? s.clave : "••••••••••••"],
                ["Entrada (IMAP)", `${s.imap.host} · puerto ${s.imap.puerto} · ${s.imap.seguridad}`],
                ["Salida (SMTP)", `${s.smtp.host} · puerto ${s.smtp.puerto} · ${s.smtp.seguridad}`],
              ].map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-muted">{k}</dt>
                  <dd className="truncate font-mono">{v}</dd>
                  <dd className="flex gap-1">
                    {k === "Contraseña" && <button className="crm-icon-btn !size-8" onClick={() => setShow(!show)} aria-label="Mostrar"><Icon name="eye" size={15} /></button>}
                    <button className="crm-icon-btn !size-8" onClick={() => copy(k === "Contraseña" ? s.clave : k === "Usuario" ? s.usuario : k.includes("IMAP") ? s.imap.host : s.smtp.host)} aria-label={`Copiar ${k}`}><Icon name="copy" size={15} /></button>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
