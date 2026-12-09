"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, fmtDate, supa } from "@/lib/crm/client";
import { codigoLead, modeloLabel, tipoLabel } from "@/lib/crm/constants";
import { gsap } from "@/lib/gsap";
import { useCrm } from "../CrmApp";
import { Avatar, EstadoPill, Icon, Spinner } from "../ui";
import { colorFor, esc, fmtSize, textToHtml, who, type Folder, type Full } from "./types";

// Lector: cabecera con acciones, ficha del lead del remitente, adjuntos y el correo en un iframe aislado.

export type ReaderAction = "reply" | "replyAll" | "forward" | "star" | "unread" | "archive" | "trash" | "spam" | "notspam" | { move: string };

function frameDoc(msg: Full, images: boolean) {
  const csp = `default-src 'none'; img-src data: ${images ? "https: http:" : ""}; style-src 'unsafe-inline'; font-src data: https:; media-src data:;`;
  let html = msg.html || `<div style="white-space:normal">${textToHtml(msg.text || "")}</div>`;
  if (images) html = html.replace(/<img([^>]*?)\sdata-src="([^"]+)"([^>]*?)\ssrc=""/gi, '<img$1 src="$2"$3').replace(/<img([^>]*?)\ssrc=""([^>]*?)\sdata-src="([^"]+)"/gi, '<img$1 src="$3"$2');
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><base target="_blank"><meta name="color-scheme" content="light">
<style>
html,body{margin:0;background:#f7f8f7;color:#1b1f1d}
body{padding:28px clamp(18px,4vw,40px) 40px;font:15px/1.6 'Albert Sans',Helvetica,Arial,sans-serif;overflow-wrap:anywhere}
img{max-width:100%;height:auto}
img[src=""]{display:inline-block;min-width:24px;min-height:16px;background:#e7ebe9;border-radius:4px}
a{color:#0b7a63}
blockquote{margin:0 0 0 .8ex;border-left:2px solid #cfd6d3;padding-left:1.2ex;color:#4c5551}
table{max-width:100%}
pre{white-space:pre-wrap}
</style></head><body>${html}</body></html>`;
}

const trusted = () => {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem("lk-mail-img") || "[]"));
  } catch {
    return new Set<string>();
  }
};

export function Reader({
  box,
  folder,
  folders,
  msg,
  loading,
  error,
  flagged,
  onAction,
  onBack,
  onReloadImages,
}: {
  box: string;
  folder?: Folder;
  folders: Folder[];
  msg: Full | null;
  loading: boolean;
  error?: string;
  flagged: boolean;
  onAction: (a: ReaderAction) => void;
  onBack: () => void;
  onReloadImages: () => void;
}) {
  const { leads, openLead, perfil, toast } = useCrm();
  const [images, setImages] = useState(false);
  const [moveOpen, setMoveOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [dl, setDl] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const sender = msg?.from[0];
  const lead = useMemo(() => (sender ? leads.find((l) => l.correo?.toLowerCase() === sender.address) : undefined), [leads, sender]);
  const isJunk = folder?.key === "junk";

  useEffect(() => {
    if (!msg) return;
    setImages(!!sender && trusted().has(sender.address));
    setMoveOpen(false);
    if (wrap.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      gsap.fromTo(wrap.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55, ease: "expo.out", clearProps: "transform" });
  }, [msg, sender]);

  const doc = useMemo(() => (msg ? frameDoc(msg, images) : ""), [msg, images]);

  async function createLead() {
    if (!msg || !sender) return;
    setCreating(true);
    const snippet = (msg.text || msg.html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 1500);
    const { data, error } = await supa()
      .from("leads")
      .insert({
        tipo: "consulta",
        canal: "correo",
        fuente: "Correo",
        creado_por: perfil.id,
        nombre: sender.name || sender.address,
        correo: sender.address,
        comentarios: `${msg.subject}\n\n${snippet}`.slice(0, 2000),
      })
      .select("id")
      .single();
    setCreating(false);
    if (error || !data) return toast({ tone: "error", title: "No se pudo crear el lead", body: error?.message });
    toast({ tone: "ok", title: "Lead creado", body: sender.name || sender.address });
    openLead(data.id as string);
  }

  async function download(i: number, filename: string) {
    if (!msg || !folder) return;
    setDl(i);
    try {
      const blob = await api<Blob>(`mail/attachment?box=${encodeURIComponent(box)}&path=${encodeURIComponent(folder.path)}&uid=${msg.uid}&i=${i}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (e) {
      toast({ tone: "error", title: "No se pudo descargar", body: (e as Error).message });
    }
    setDl(null);
  }

  if (loading && !msg)
    return (
      <div className="mr-pane">
        <div className="flex flex-col gap-4 p-7">
          <div className="crm-skel h-7 w-2/3" />
          <div className="flex items-center gap-3">
            <div className="crm-skel size-10 rounded-full" />
            <div className="crm-skel h-4 w-1/3" />
          </div>
          <div className="crm-skel mt-4 h-[50svh] w-full rounded-[12px]" />
        </div>
      </div>
    );
  if (error)
    return (
      <div className="mr-pane grid place-items-center p-10 text-center text-muted">
        <div className="flex flex-col items-center gap-3">
          <Icon name="spam" size={24} />
          <p>{error}</p>
          <button className="crm-btn-sm md:hidden" onClick={onBack}>Volver</button>
        </div>
      </div>
    );
  if (!msg)
    return (
      <div className="mr-pane mr-empty">
        <img src="/media/brand/lynkco-logo-white.svg" alt="" width={120} height={18} className="opacity-20" />
        <p className="mt-6 text-muted">Selecciona un correo para leerlo</p>
        <p className="mt-2 text-[length:var(--text-xs)] text-dim">
          Atajos: <kbd className="crm-kbd">j</kbd> <kbd className="crm-kbd">k</kbd> moverse · <kbd className="crm-kbd">r</kbd> responder · <kbd className="crm-kbd">c</kbd> redactar
        </p>
      </div>
    );

  const btn = (a: ReaderAction, icon: string, label: string, on?: boolean) => (
    <button className="crm-icon-btn" onClick={() => onAction(a)} aria-label={label} title={label} aria-pressed={on || undefined}>
      <Icon name={icon} size={17} />
    </button>
  );

  return (
    <div className="mr-pane" ref={wrap}>
      <div className="mr-toolbar">
        <button className="crm-icon-btn md:hidden" onClick={onBack} aria-label="Volver a la lista">
          <Icon name="back" />
        </button>
        {btn("reply", "reply", "Responder (r)")}
        {btn("replyAll", "replyAll", "Responder a todos (a)")}
        {btn("forward", "forward", "Reenviar (f)")}
        <span className="mx-1 h-5 w-px bg-[var(--line)]" />
        {btn("archive", "archive", "Archivar (e)")}
        {btn("trash", "trash", folder?.key === "trash" ? "Eliminar definitivamente (#)" : "Eliminar (#)")}
        {btn(isJunk ? "notspam" : "spam", isJunk ? "inbox" : "spam", isJunk ? "No es spam" : "Marcar como spam")}
        <div className="relative">
          <button className="crm-icon-btn" onClick={() => setMoveOpen(!moveOpen)} aria-label="Mover a carpeta" title="Mover a…" aria-expanded={moveOpen}>
            <Icon name="folder" size={17} />
          </button>
          {moveOpen && (
            <ul className="mc-menu left-0 top-[calc(100%+6px)]" role="menu">
              {folders
                .filter((f) => f.path !== folder?.path)
                .map((f) => (
                  <li key={f.path}>
                    <button role="menuitem" onClick={() => { setMoveOpen(false); onAction({ move: f.path }); }}>
                      {f.name}
                    </button>
                  </li>
                ))}
            </ul>
          )}
        </div>
        <span className="ml-auto" />
        {btn("unread", "mail", "Marcar como no leído (u)")}
        {btn("star", "star", flagged ? "Quitar destacado (s)" : "Destacar (s)", flagged)}
      </div>

      <div className="mr-head crm-scroll">
        <div className="px-5 pb-3 pt-5 md:px-7">
          <h2 className="mr-subject">{msg.subject}</h2>
          <div className="mt-5 flex items-start gap-3">
            <Avatar name={who(sender)} color={colorFor(sender?.address || "")} size={42} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-bold">{who(sender)}</span>
                <span className="truncate text-[length:var(--text-sm)] text-muted">&lt;{sender?.address}&gt;</span>
              </p>
              <p className="mt-0.5 truncate text-[length:var(--text-xs)] text-muted">
                Para {msg.to.map((a) => a.name || a.address).join(", ") || "—"}
                {msg.cc.length > 0 && ` · Cc ${msg.cc.map((a) => a.name || a.address).join(", ")}`}
              </p>
            </div>
            <time className="shrink-0 text-[length:var(--text-xs)] text-muted" dateTime={msg.date}>
              {fmtDate(msg.date)}
            </time>
          </div>

          {sender && !/@lynkco\.bo$/.test(sender.address) && (
            <div className="mr-lead">
              {lead ? (
                <button className="flex w-full items-center gap-3 text-left" onClick={() => openLead(lead.id)}>
                  <span className="mr-lead-icon">
                    <Icon name="leads" size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[length:var(--text-xs)] uppercase tracking-[0.1em] text-muted">Lead {codigoLead(lead.codigo)}</span>
                    <span className="block truncate text-[length:var(--text-sm)]">
                      <b>{lead.nombre}</b> · {tipoLabel(lead.tipo)} · {modeloLabel(lead.modelo)}
                      {lead.ciudad ? ` · ${lead.ciudad}` : ""}
                    </span>
                  </span>
                  <EstadoPill estado={lead.estado} size="sm" />
                  <Icon name="right" size={16} className="text-muted" />
                </button>
              ) : (
                <div className="flex w-full flex-wrap items-center gap-3">
                  <span className="mr-lead-icon">
                    <Icon name="userPlus" size={16} />
                  </span>
                  <span className="min-w-0 flex-1 text-[length:var(--text-sm)] text-ink-2">Este remitente no está en el CRM.</span>
                  <button className="crm-btn-sm primary" onClick={createLead} disabled={creating}>
                    {creating ? <Spinner size={14} /> : <Icon name="plus" size={15} />}
                    Crear lead
                  </button>
                </div>
              )}
            </div>
          )}

          {msg.remoteImages > 0 && !images && (
            <div className="mr-imgbar">
              <Icon name="image" size={16} />
              <span className="flex-1">Imágenes remotas bloqueadas para proteger tu privacidad.</span>
              <button className="font-bold text-ink hover:underline" onClick={() => { setImages(true); onReloadImages(); }}>
                Mostrar
              </button>
              {sender && (
                <button
                  className="text-ink-2 hover:text-ink hover:underline"
                  onClick={() => {
                    const t = trusted();
                    t.add(sender.address);
                    try {
                      localStorage.setItem("lk-mail-img", JSON.stringify([...t].slice(-300)));
                    } catch {
                      /* ignorar */
                    }
                    setImages(true);
                    onReloadImages();
                  }}
                >
                  Siempre de este remitente
                </button>
              )}
            </div>
          )}
        </div>

        {msg.attachments.length > 0 && (
          <ul className="mr-atts crm-scroll" aria-label="Adjuntos">
            {msg.attachments.map((a) => (
              <li key={a.i}>
                <button className="mr-att" onClick={() => download(a.i, a.filename)} disabled={dl === a.i} title={`Descargar ${a.filename}`}>
                  <span className="mr-att-ext">{(a.filename.split(".").pop() || "").slice(0, 4).toUpperCase() || "ARCH"}</span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-[length:var(--text-sm)]">{a.filename}</span>
                    <span className="block text-[length:var(--text-xs)] text-muted">{fmtSize(a.size)}</span>
                  </span>
                  {dl === a.i ? <Spinner size={14} /> : <Icon name="download" size={16} className="text-muted" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mr-frame-wrap">
        {loading && (
          <div className="absolute right-4 top-4 z-[1] text-muted">
            <Spinner />
          </div>
        )}
        <iframe title={`Correo: ${esc(msg.subject)}`} className="mr-frame" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={doc} />
      </div>
    </div>
  );
}
