"use client";
import { useCallback, useEffect, useState } from "react";
import { api, timeAgo } from "@/lib/crm/client";
import { CIUDADES, type Perfil } from "@/lib/crm/constants";
import { gsap } from "@/lib/gsap";
import { useCrm } from "./CrmApp";
import { PageHead } from "./Shell";
import { Avatar, Empty, Field, Icon, Modal, Spinner, Tag } from "./ui";

// Equipo (solo administradores): alta de asesores con su propio correo @lynkco.bo, roles, accesos y contraseñas.

type Miembro = Perfil & { ultimo_ingreso: string | null; buzones: string[] };
type Data = { equipo: Miembro[]; buzones: { direccion: string; nombre: string }[] };

export function TeamView() {
  const { perfil, leads, toast } = useCrm();
  const [data, setData] = useState<Data | null>(null);
  const [edit, setEdit] = useState<Miembro | null>(null);
  const [adding, setAdding] = useState(false);
  const [secret, setSecret] = useState<{ correo: string; password: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await api<Data>("team"));
    } catch (e) {
      toast({ tone: "error", title: (e as Error).message });
    }
  }, [toast]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (data && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.from(".tm-in", { y: 16, opacity: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" });
  }, [data]);

  if (perfil.rol !== "admin") return <Empty icon="lock" title="Solo para administradores" />;

  return (
    <div>
      <PageHead eyebrow={data ? `${data.equipo.filter((m) => m.activo).length} activos` : "Equipo"} title="Equipo">
        <button className="crm-btn-sm primary" onClick={() => setAdding(true)}><Icon name="userPlus" size={16} /> Agregar asesor</button>
      </PageHead>
      {!data ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="crm-skel h-44" />)}</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {data.equipo.map((m) => {
            const mine = leads.filter((l) => l.asignado_a === m.id);
            return (
              <article key={m.id} className={`tm-in crm-card flex flex-col p-5 ${m.activo ? "" : "opacity-55"}`}>
                <div className="flex items-start gap-4">
                  <Avatar name={m.nombre} color={m.color} size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[length:var(--text-md)] font-bold">{m.nombre}</p>
                    <p className="truncate text-[length:var(--text-sm)] text-muted">{m.correo}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Tag tone={m.rol === "admin" ? "accent" : "plain"}>{m.rol === "admin" ? "Administrador" : "Asesor"}</Tag>
                      {!m.activo && <Tag tone="warn">Desactivado</Tag>}
                      {m.ciudad && <Tag>{m.ciudad}</Tag>}
                    </div>
                  </div>
                  <button className="crm-icon-btn" onClick={() => setEdit(m)} aria-label={`Editar ${m.nombre}`}><Icon name="settings" size={17} /></button>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[var(--line-soft)] pt-4 text-center">
                  <div><p className="text-[length:var(--text-lg)] font-light tabular-nums">{mine.length}</p><p className="text-[11.5px] text-muted">Asignados</p></div>
                  <div><p className="text-[length:var(--text-lg)] font-light tabular-nums">{mine.filter((l) => !["vendido", "perdido"].includes(l.estado)).length}</p><p className="text-[11.5px] text-muted">Abiertos</p></div>
                  <div><p className="text-[length:var(--text-lg)] font-light tabular-nums">{mine.filter((l) => l.estado === "vendido").length}</p><p className="text-[11.5px] text-muted">Vendidos</p></div>
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-[length:var(--text-xs)] text-muted">
                  <Icon name="mail" size={13} /> {m.buzones.length ? m.buzones.join(", ") : "Sin buzones"}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[length:var(--text-xs)] text-dim">
                  <Icon name="clock" size={13} /> {m.ultimo_ingreso ? `Último ingreso ${timeAgo(m.ultimo_ingreso)}` : "Nunca ingresó"}
                </p>
              </article>
            );
          })}
        </div>
      )}
      {data && <AddMember open={adding} onClose={() => setAdding(false)} buzones={data.buzones} onDone={(s) => { setSecret(s); load(); }} />}
      {data && edit && <EditMember m={edit} buzones={data.buzones} onClose={() => setEdit(null)} onDone={(s) => { if (s) setSecret(s); load(); }} />}
      <SecretModal secret={secret} onClose={() => setSecret(null)} />
    </div>
  );
}

function BoxChecks({ all, value, onChange }: { all: { direccion: string; nombre: string }[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-col gap-2">
      {all.map((b) => (
        <label key={b.direccion} className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--line-soft)] px-3 py-2.5 hover:border-[var(--line)]">
          <input type="checkbox" className="accent-[var(--color-accent)]" checked={value.includes(b.direccion)} onChange={(e) => onChange(e.target.checked ? [...value, b.direccion] : value.filter((x) => x !== b.direccion))} />
          <span className="flex-1 text-[length:var(--text-sm)]">{b.direccion}</span>
          <span className="text-[length:var(--text-xs)] text-muted">{b.nombre}</span>
        </label>
      ))}
    </div>
  );
}

function AddMember({ open, onClose, buzones, onDone }: { open: boolean; onClose: () => void; buzones: Data["buzones"]; onDone: (s: { correo: string; password: string }) => void }) {
  const [f, setF] = useState({ nombre: "", rol: "asesor", crearBuzon: true, localpart: "", correo: "", telefono: "", ciudad: "Santa Cruz", buzones: ["contacto@lynkco.bo"] as string[] });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const suggest = (n: string) => {
    const p = n.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/\s+/).filter(Boolean);
    return p.length > 1 ? `${p[0][0]}${p[p.length - 1]}` : p[0] || "";
  };
  async function save() {
    setErr("");
    setBusy(true);
    try {
      const r = await api<{ correo: string; password: string }>("team", { method: "POST", body: JSON.stringify(f) });
      onClose();
      onDone(r);
      setF({ ...f, nombre: "", localpart: "", correo: "", telefono: "" });
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  }
  return (
    <Modal open={open} onClose={onClose} title="Agregar al equipo" width={600} footer={<><button className="crm-btn-sm" onClick={onClose}>Cancelar</button><button className="crm-btn-sm primary" onClick={save} disabled={busy}>{busy ? <Spinner size={14} /> : "Crear acceso"}</button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Nombre completo"><input className="crm-input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value, localpart: f.localpart && f.localpart !== suggest(f.nombre) ? f.localpart : suggest(e.target.value) })} /></Field></div>
        <Field label="Rol">
          <select className="crm-select" value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value })}>
            <option value="asesor">Asesor de ventas</option>
            <option value="admin">Administrador</option>
          </select>
        </Field>
        <Field label="Ciudad">
          <select className="crm-select" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })}>{CIUDADES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <div className="sm:col-span-2">
          <div className="crm-seg mb-3" role="group">
            <button aria-pressed={f.crearBuzon} onClick={() => setF({ ...f, crearBuzon: true })}>Nuevo correo @lynkco.bo</button>
            <button aria-pressed={!f.crearBuzon} onClick={() => setF({ ...f, crearBuzon: false })}>Usar otro correo</button>
          </div>
          {f.crearBuzon ? (
            <Field label="Dirección" hint="Se crea su buzón propio, listo para usar en el CRM y en el teléfono.">
              <div className="flex items-center rounded-[10px] border border-[var(--line)] focus-within:border-[var(--color-accent)]">
                <input className="crm-input !border-0 !shadow-none" value={f.localpart} onChange={(e) => setF({ ...f, localpart: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, "") })} />
                <span className="pr-4 text-muted">@lynkco.bo</span>
              </div>
            </Field>
          ) : (
            <Field label="Correo para ingresar"><input className="crm-input" type="email" value={f.correo} onChange={(e) => setF({ ...f, correo: e.target.value })} /></Field>
          )}
        </div>
        <Field label="Celular (opcional)"><input className="crm-input" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="Acceso a buzones compartidos"><BoxChecks all={buzones} value={f.buzones} onChange={(v) => setF({ ...f, buzones: v })} /></Field></div>
      </div>
      {err && <p className="mt-4 text-[length:var(--text-sm)] text-[var(--color-error)]">{err}</p>}
    </Modal>
  );
}

function EditMember({ m, buzones, onClose, onDone }: { m: Miembro; buzones: Data["buzones"]; onClose: () => void; onDone: (s?: { correo: string; password: string }) => void }) {
  const { perfil } = useCrm();
  const [f, setF] = useState({ nombre: m.nombre, rol: m.rol, telefono: m.telefono || "", ciudad: m.ciudad || "", activo: m.activo, buzones: m.buzones });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save(extra: Record<string, unknown> = {}) {
    setErr("");
    setBusy(true);
    try {
      const r = await api<{ password?: string }>("team", { method: "PATCH", body: JSON.stringify({ id: m.id, ...f, ...extra }) });
      onClose();
      onDone(r.password ? { correo: m.correo, password: r.password } : undefined);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  }
  return (
    <Modal
      open
      onClose={onClose}
      title={m.nombre}
      width={600}
      footer={
        <>
          <button className="crm-btn-sm mr-auto" onClick={() => save({ resetPassword: true })} disabled={busy}><Icon name="lock" size={14} /> Nueva contraseña</button>
          <button className="crm-btn-sm" onClick={onClose}>Cancelar</button>
          <button className="crm-btn-sm primary" onClick={() => save()} disabled={busy}>{busy ? <Spinner size={14} /> : "Guardar"}</button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Nombre"><input className="crm-input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} /></Field></div>
        <Field label="Rol">
          <select className="crm-select" value={f.rol} onChange={(e) => setF({ ...f, rol: e.target.value as Perfil["rol"] })} disabled={m.id === perfil.id}>
            <option value="asesor">Asesor de ventas</option>
            <option value="admin">Administrador</option>
          </select>
        </Field>
        <Field label="Ciudad">
          <select className="crm-select" value={f.ciudad} onChange={(e) => setF({ ...f, ciudad: e.target.value })}>
            <option value="">—</option>
            {CIUDADES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Celular"><input className="crm-input" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} /></Field>
        <Field label="Acceso">
          <button className={`crm-btn-sm h-[42px] justify-center ${f.activo ? "is-on" : "danger"}`} onClick={() => setF({ ...f, activo: !f.activo })} disabled={m.id === perfil.id}>
            {f.activo ? "Activo" : "Desactivado"}
          </button>
        </Field>
        <div className="sm:col-span-2"><Field label="Buzones"><BoxChecks all={buzones} value={f.buzones} onChange={(v) => setF({ ...f, buzones: v })} /></Field></div>
      </div>
      {err && <p className="mt-4 text-[length:var(--text-sm)] text-[var(--color-error)]">{err}</p>}
    </Modal>
  );
}

function SecretModal({ secret, onClose }: { secret: { correo: string; password: string } | null; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  if (!secret) return null;
  const msg = `Tu acceso al CRM de Lynk & Co Bolivia:\nhttps://crm.lynkco.bo\nUsuario: ${secret.correo}\nContraseña: ${secret.password}`;
  return (
    <Modal open onClose={onClose} title="Acceso listo" width={480} footer={<button className="crm-btn-sm primary" onClick={onClose}>Listo</button>}>
      <p className="text-[length:var(--text-sm)] text-ink-2">Comparte estos datos con la persona. La contraseña solo se muestra ahora.</p>
      <div className="crm-card mt-4 flex flex-col gap-2 p-4 font-mono text-[length:var(--text-sm)]">
        <span>crm.lynkco.bo</span>
        <span>{secret.correo}</span>
        <span className="text-[var(--color-accent)]">{secret.password}</span>
      </div>
      <div className="mt-4 flex gap-2">
        <button className="crm-btn-sm" onClick={() => { navigator.clipboard.writeText(msg); setCopied(true); }}><Icon name="copy" size={15} /> {copied ? "Copiado" : "Copiar"}</button>
        <a className="crm-btn-sm" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={15} /> Enviar por WhatsApp</a>
      </div>
    </Modal>
  );
}
