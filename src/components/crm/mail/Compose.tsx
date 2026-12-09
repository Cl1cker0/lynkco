"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/crm/client";
import { modeloLabel } from "@/lib/crm/constants";
import { gsap } from "@/lib/gsap";
import { useCrm } from "../CrmApp";
import { Icon, Spinner } from "../ui";
import { signatureHtml, TEMPLATES } from "./templates";
import { esc, fmtSize, isEmail } from "./types";

// Redactor: hoja inferior derecha (pantalla completa en el teléfono) con destinatarios, formato,
// plantillas, adjuntos por arrastre y firma automática.

export type Draft = {
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  html?: string;
  quote?: string;
  inReplyTo?: string;
  references?: string[];
  replyUid?: number;
  replyPath?: string;
  leadId?: string;
  files?: File[];
  title?: string;
};

const MAX = 20 * 1024 * 1024;

type Sug = { label: string; email: string; hint: string };

function Recipients({ label, value, onChange, suggestions, autoFocus }: { label: string; value: string[]; onChange: (v: string[]) => void; suggestions: Sug[]; autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return suggestions.filter((x) => !value.includes(x.email) && (x.email.includes(s) || x.label.toLowerCase().includes(s))).slice(0, 6);
  }, [q, suggestions, value]);
  const add = (raw: string) => {
    const parts = raw.split(/[,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    const ok = parts.filter(isEmail).filter((e) => !value.includes(e));
    if (ok.length) onChange([...value, ...ok]);
    setQ(parts.filter((p) => !isEmail(p)).join(" "));
  };
  return (
    <div className="mc-row" onClick={() => input.current?.focus()}>
      <span className="mc-row-label">{label}</span>
      <div className="mc-chips">
        {value.map((e) => (
          <span key={e} className="mc-chip">
            {e}
            <button type="button" aria-label={`Quitar ${e}`} onClick={(ev) => { ev.stopPropagation(); onChange(value.filter((x) => x !== e)); }}>
              <Icon name="x" size={12} />
            </button>
          </span>
        ))}
        <div className="relative min-w-[140px] flex-1">
          <input
            ref={input}
            autoFocus={autoFocus}
            aria-label={label}
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
            onFocus={() => setOpen(true)}
            onBlur={() => { setTimeout(() => setOpen(false), 150); if (q.trim()) add(q); }}
            onKeyDown={(e) => {
              if (open && matches.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                e.preventDefault();
                setHi((h) => (e.key === "ArrowDown" ? Math.min(h + 1, matches.length - 1) : Math.max(h - 1, 0)));
              } else if (e.key === "Enter" || e.key === "," || e.key === ";" || e.key === "Tab") {
                if (open && matches[hi] && e.key !== ",") {
                  e.preventDefault();
                  onChange([...value, matches[hi].email]);
                  setQ("");
                } else if (q.trim()) {
                  if (e.key !== "Tab") e.preventDefault();
                  add(q);
                }
              } else if (e.key === "Backspace" && !q && value.length) onChange(value.slice(0, -1));
            }}
            className="mc-input"
          />
          {open && matches.length > 0 && (
            <ul className="mc-sug" role="listbox">
              {matches.map((m, i) => (
                <li key={m.email} role="option" aria-selected={i === hi}>
                  <button type="button" className={i === hi ? "is-active" : ""} onMouseDown={(e) => { e.preventDefault(); onChange([...value, m.email]); setQ(""); }}>
                    <span className="font-bold">{m.label}</span>
                    <span className="text-muted">{m.email}</span>
                    <span className="ml-auto text-[11px] text-dim">{m.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function Compose({ box, draft, onClose, onSent }: { box: string; draft: Draft; onClose: () => void; onSent?: () => void }) {
  const { leads, equipo, perfil, toast, refreshUnseen } = useCrm();
  const [to, setTo] = useState<string[]>(draft.to || []);
  const [cc, setCc] = useState<string[]>(draft.cc || []);
  const [bcc, setBcc] = useState<string[]>(draft.bcc || []);
  const [showCc, setShowCc] = useState(!!(draft.cc?.length || draft.bcc?.length));
  const [subject, setSubject] = useState(draft.subject || "");
  const [files, setFiles] = useState<File[]>(draft.files || []);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [min, setMin] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const dirty = useRef(false);

  const lead = draft.leadId ? leads.find((l) => l.id === draft.leadId) : to[0] ? leads.find((l) => l.correo?.toLowerCase() === to[0]) : undefined;

  const suggestions = useMemo<Sug[]>(() => {
    const seen = new Set<string>();
    const out: Sug[] = [];
    for (const p of equipo) if (p.correo && !seen.has(p.correo)) { seen.add(p.correo); out.push({ label: p.nombre, email: p.correo.toLowerCase(), hint: "Equipo" }); }
    for (const l of leads) {
      const e = l.correo?.toLowerCase();
      if (e && !seen.has(e)) { seen.add(e); out.push({ label: l.nombre, email: e, hint: `Lead · ${modeloLabel(l.modelo)}` }); }
    }
    return out;
  }, [leads, equipo]);

  useEffect(() => {
    if (body.current) {
      body.current.innerHTML = `${draft.html || "<p><br></p>"}${signatureHtml(perfil.nombre, perfil.firma)}${draft.quote || ""}`;
      if (!draft.to?.length) return;
      // Cursor al inicio del cuerpo.
      const r = document.createRange();
      r.setStart(body.current.firstChild || body.current, 0);
      r.collapse(true);
      const s = window.getSelection();
      s?.removeAllRanges();
      s?.addRange(r);
      body.current.focus();
    }
    if (sheet.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(sheet.current, { y: 40, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exec = (cmd: string, val?: string) => {
    body.current?.focus();
    document.execCommand(cmd, false, val);
    dirty.current = true;
  };

  const applyTemplate = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t || !body.current) return;
    const ctx = { nombre: lead?.nombre, modelo: lead?.modelo ? modeloLabel(lead.modelo) : undefined, asesor: perfil.nombre };
    if (!subject.trim() || !draft.inReplyTo) setSubject(t.subject(ctx));
    const firma = body.current.querySelector("[data-firma]");
    // Reemplaza lo escrito antes de la firma; conserva firma y cita.
    while (body.current.firstChild && body.current.firstChild !== firma) body.current.removeChild(body.current.firstChild);
    const tmp = document.createElement("div");
    tmp.innerHTML = t.html(ctx);
    body.current.insertBefore(tmp, firma);
    tmp.replaceWith(...Array.from(tmp.childNodes));
    dirty.current = true;
    setTplOpen(false);
  };

  const addFiles = (list: FileList | File[]) => {
    const arr = Array.from(list);
    const total = [...files, ...arr].reduce((n, f) => n + f.size, 0);
    if (total > MAX) return toast({ tone: "error", title: "Adjuntos demasiado grandes", body: "El máximo es 20 MB por correo." });
    setFiles((f) => [...f, ...arr]);
    dirty.current = true;
  };

  const close = () => {
    const hasText = (body.current?.innerText || "").replace(/--[\s\S]*$/, "").trim().length > 0;
    if ((dirty.current || hasText || files.length) && !draft.inReplyTo && !confirm("¿Descartar este correo?")) return;
    if (sheet.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.to(sheet.current, { y: 30, opacity: 0, duration: 0.25, ease: "power2.in", onComplete: onClose });
    else onClose();
  };

  async function send() {
    if (busy) return;
    if (!to.length) return toast({ tone: "error", title: "Agrega un destinatario" });
    if (!subject.trim() && !confirm("¿Enviar sin asunto?")) return;
    setBusy(true);
    const html = body.current?.innerHTML || "";
    const text = body.current?.innerText || "";
    const fd = new FormData();
    fd.set("box", box);
    fd.set("to", to.join(","));
    fd.set("cc", cc.join(","));
    fd.set("bcc", bcc.join(","));
    fd.set("subject", subject);
    fd.set("html", `<div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#1d2220">${html}</div>`);
    fd.set("text", text);
    if (draft.inReplyTo) fd.set("inReplyTo", draft.inReplyTo);
    if (draft.references?.length) fd.set("references", draft.references.join(" "));
    if (draft.replyUid) fd.set("replyUid", String(draft.replyUid));
    if (draft.replyPath) fd.set("replyPath", draft.replyPath);
    const leadId = draft.leadId || lead?.id;
    if (leadId) fd.set("leadId", leadId);
    for (const f of files) fd.append("files", f, f.name);
    try {
      await api("mail/send", { method: "POST", body: fd });
      toast({ tone: "ok", title: "Correo enviado", body: to.join(", ") });
      refreshUnseen();
      onSent?.();
      onClose();
    } catch (e) {
      toast({ tone: "error", title: "No se pudo enviar", body: (e as Error).message });
      setBusy(false);
    }
  }

  return (
    <div
      ref={sheet}
      className={`mc-sheet ${full ? "is-full" : ""} ${min ? "is-min" : ""}`}
      role="dialog"
      aria-label={draft.title || "Nuevo correo"}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); send(); }
        if (e.key === "Escape") { e.stopPropagation(); close(); }
      }}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setDrag(false); }}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
    >
      <header className="mc-head">
        <button type="button" className="min-w-0 flex-1 truncate text-left font-bold" onClick={() => setMin(!min)}>
          {draft.title || "Nuevo correo"}
          {lead && <span className="ml-2 font-normal text-muted">· {lead.nombre}</span>}
        </button>
        <button className="crm-icon-btn hidden md:inline-grid" onClick={() => setMin(!min)} aria-label={min ? "Restaurar" : "Minimizar"}>
          <Icon name={min ? "down" : "down"} size={16} className={min ? "rotate-180" : ""} />
        </button>
        <button className="crm-icon-btn hidden md:inline-grid" onClick={() => { setFull(!full); setMin(false); }} aria-label={full ? "Reducir" : "Ampliar"}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            {full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
          </svg>
        </button>
        <button className="crm-icon-btn" onClick={close} aria-label="Cerrar">
          <Icon name="x" size={17} />
        </button>
      </header>

      {!min && (
        <>
          <div className="mc-fields">
            <div className="flex items-start">
              <div className="min-w-0 flex-1">
                <Recipients label="Para" value={to} onChange={(v) => { setTo(v); dirty.current = true; }} suggestions={suggestions} autoFocus={!draft.to?.length} />
              </div>
              {!showCc && (
                <button type="button" className="mc-ccbtn" onClick={() => setShowCc(true)}>
                  Cc / Cco
                </button>
              )}
            </div>
            {showCc && <Recipients label="Cc" value={cc} onChange={setCc} suggestions={suggestions} />}
            {showCc && <Recipients label="Cco" value={bcc} onChange={setBcc} suggestions={suggestions} />}
            <label className="mc-row">
              <span className="mc-row-label">Asunto</span>
              <input value={subject} onChange={(e) => { setSubject(e.target.value); dirty.current = true; }} className="mc-input font-bold" aria-label="Asunto" />
            </label>
          </div>

          <div className="mc-toolbar" role="toolbar" aria-label="Formato">
            <button type="button" className="crm-icon-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("bold")} aria-label="Negrita" title="Negrita (Ctrl+B)">
              <Icon name="bold" size={16} />
            </button>
            <button type="button" className="crm-icon-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("italic")} aria-label="Cursiva" title="Cursiva (Ctrl+I)">
              <Icon name="italic" size={16} />
            </button>
            <button type="button" className="crm-icon-btn" onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertUnorderedList")} aria-label="Lista" title="Lista">
              <Icon name="ul" size={16} />
            </button>
            <button
              type="button"
              className="crm-icon-btn"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const url = prompt("Dirección del enlace", "https://");
                if (url && /^(https?:|mailto:|tel:)/.test(url)) exec("createLink", url);
              }}
              aria-label="Enlace"
              title="Enlace"
            >
              <Icon name="link" size={16} />
            </button>
            <span className="mx-1 h-5 w-px bg-[var(--line)]" />
            <div className="relative">
              <button type="button" className="crm-btn-sm !h-8" onClick={() => setTplOpen(!tplOpen)} aria-expanded={tplOpen}>
                <Icon name="template" size={15} />
                Plantillas
                <Icon name="down" size={14} />
              </button>
              {tplOpen && (
                <ul className="mc-menu bottom-auto top-[calc(100%+6px)]" role="menu">
                  {TEMPLATES.map((t) => (
                    <li key={t.id}>
                      <button type="button" role="menuitem" onClick={() => applyTemplate(t.id)}>
                        {t.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <label className="crm-icon-btn ml-auto cursor-pointer" title="Adjuntar archivos">
              <Icon name="clip" size={16} />
              <input type="file" multiple className="sr-only" aria-label="Adjuntar archivos" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
            </label>
          </div>

          <div className="mc-body-wrap crm-scroll">
            <div
              ref={body}
              className="mc-body"
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label="Mensaje"
              onInput={() => (dirty.current = true)}
              onPaste={(e) => {
                // Pegar como texto limpio para no arrastrar estilos ajenos.
                if (e.clipboardData.types.includes("text/html")) {
                  e.preventDefault();
                  const t = e.clipboardData.getData("text/plain");
                  document.execCommand("insertHTML", false, esc(t).replace(/\n/g, "<br>"));
                }
              }}
            />
            {drag && (
              <div className="mc-drop">
                <Icon name="clip" size={22} />
                Suelta los archivos para adjuntarlos
              </div>
            )}
          </div>

          {files.length > 0 && (
            <ul className="mc-files">
              {files.map((f, i) => (
                <li key={i} className="mc-file">
                  <Icon name="clip" size={14} />
                  <span className="truncate">{f.name}</span>
                  <span className="text-dim">{fmtSize(f.size)}</span>
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Quitar ${f.name}`}>
                    <Icon name="x" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <footer className="mc-foot">
            <button className="btn btn-primary !h-11 !px-6" onClick={send} disabled={busy}>
              {busy ? <Spinner /> : <Icon name="send" size={16} />}
              {busy ? "Enviando…" : "Enviar"}
            </button>
            <span className="hidden text-[length:var(--text-xs)] text-dim md:inline">Ctrl + Enter para enviar</span>
            <span className="ml-auto truncate text-[length:var(--text-xs)] text-muted">Desde {box}</span>
          </footer>
        </>
      )}
    </div>
  );
}
