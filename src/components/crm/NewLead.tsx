"use client";
import { useEffect, useState } from "react";
import { supa } from "@/lib/crm/client";
import { CANALES, CIUDADES, MODELOS, TIPOS, canalLabel, type Lead } from "@/lib/crm/constants";
import { useCrm } from "./CrmApp";
import { Field, Modal, Spinner } from "./ui";

// Alta manual de un lead (llamada, WhatsApp, visita al showroom o correo).
export function NewLead({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: Partial<Lead> }) {
  const { perfil, equipo, openLead, toast } = useCrm();
  const blank = { nombre: "", celular: "", correo: "", tipo: "test_drive", modelo: "z20", version: "", ciudad: "Santa Cruz", canal: "whatsapp", asignado_a: perfil.rol === "asesor" ? perfil.id : "", comentarios: "" };
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open) {
      setF({ ...blank, ...Object.fromEntries(Object.entries(initial || {}).filter(([, v]) => v != null)) } as typeof blank);
      setErr("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value, ...(k === "modelo" ? { version: "" } : {}) });
  const versiones = MODELOS.find((m) => m.id === f.modelo)?.versiones ?? [];

  async function save() {
    setErr("");
    if (!f.nombre.trim()) return setErr("Escribe el nombre del cliente");
    if (!f.celular.trim() && !f.correo.trim()) return setErr("Agrega al menos un celular o un correo");
    setBusy(true);
    const { data, error } = await supa()
      .from("leads")
      .insert({
        nombre: f.nombre.trim(),
        celular: f.celular.trim() || null,
        correo: f.correo.trim().toLowerCase() || null,
        tipo: f.tipo,
        modelo: f.modelo || null,
        version: f.version || null,
        ciudad: f.ciudad || null,
        canal: f.canal,
        fuente: canalLabel(f.canal),
        asignado_a: f.asignado_a || null,
        comentarios: f.comentarios.trim() || null,
        consentimiento: true,
        creado_por: perfil.id,
      })
      .select("id")
      .single();
    setBusy(false);
    if (error) return setErr("No se pudo guardar: " + error.message);
    toast({ tone: "ok", title: "Lead creado", body: f.nombre });
    onClose();
    openLead(data.id);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nuevo lead"
      width={640}
      footer={
        <>
          <button className="crm-btn-sm" onClick={onClose}>Cancelar</button>
          <button className="crm-btn-sm primary" onClick={save} disabled={busy}>{busy ? <Spinner /> : "Crear lead"}</button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Field label="Nombre completo"><input className="crm-input" value={f.nombre} onChange={set("nombre")} autoFocus /></Field></div>
        <Field label="Celular"><input className="crm-input" inputMode="tel" value={f.celular} onChange={set("celular")} placeholder="7XXXXXXX" /></Field>
        <Field label="Correo"><input className="crm-input" type="email" value={f.correo} onChange={set("correo")} /></Field>
        <Field label="Tipo de consulta">
          <select className="crm-select" value={f.tipo} onChange={set("tipo")}>{TIPOS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}</select>
        </Field>
        <Field label="Canal">
          <select className="crm-select" value={f.canal} onChange={set("canal")}>{CANALES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </Field>
        <Field label="Modelo">
          <select className="crm-select" value={f.modelo} onChange={set("modelo")}>
            {MODELOS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            <option value="">Sin definir</option>
          </select>
        </Field>
        <Field label="Versión">
          <select className="crm-select" value={f.version} onChange={set("version")} disabled={!versiones.length}>
            <option value="">Sin definir</option>
            {versiones.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </Field>
        <Field label="Ciudad">
          <select className="crm-select" value={f.ciudad} onChange={set("ciudad")}>{CIUDADES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        <Field label="Asignar a">
          <select className="crm-select" value={f.asignado_a} onChange={set("asignado_a")}>
            <option value="">Sin asignar</option>
            {equipo.filter((p) => p.activo).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2"><Field label="Comentarios"><textarea className="crm-textarea" value={f.comentarios} onChange={set("comentarios")} /></Field></div>
      </div>
      {err && <p className="mt-4 text-[length:var(--text-sm)] text-[var(--color-error)]">{err}</p>}
    </Modal>
  );
}
