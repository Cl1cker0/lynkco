"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/crm/client";
import { codigoLead, modeloLabel } from "@/lib/crm/constants";
import { gsap } from "@/lib/gsap";
import { useCrm } from "../CrmApp";
import { Avatar, Empty, Icon, Spinner } from "../ui";
import { Compose, type Draft } from "./Compose";
import { Reader, type ReaderAction } from "./Reader";
import { TEMPLATES } from "./templates";
import { colorFor, esc, FOLDER_ICON, listDate, textToHtml, who, type Folder, type Full, type Page, type Summary } from "./types";

// Correo del CRM: buzones y carpetas, lista de mensajes y lector, con atajos de teclado y redactor.

const enc = encodeURIComponent;

export function MailView() {
  const { buzones, unseen, refreshUnseen, compose, setCompose, toast, leads } = useCrm();
  const params = useSearchParams();
  const [box, setBox] = useState(() => {
    const b = params.get("box");
    return b && buzones.some((x) => x.direccion === b) ? b : buzones[0]?.direccion || "";
  });
  const [folders, setFolders] = useState<Folder[]>([]);
  const [path, setPath] = useState("INBOX");
  const [items, setItems] = useState<Summary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [listBusy, setListBusy] = useState(true);
  const [listErr, setListErr] = useState("");
  const [more, setMore] = useState(false);
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState<Full | null>(null);
  const [msgBusy, setMsgBusy] = useState(false);
  const [msgErr, setMsgErr] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pull, setPull] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const reqId = useRef(0);
  const folder = folders.find((f) => f.path === path);

  // ===== Carga =====
  const loadFolders = useCallback(async () => {
    if (!box) return;
    try {
      const r = await api<{ folders: Folder[] }>(`mail/folders?box=${enc(box)}`);
      setFolders(r.folders);
    } catch {
      /* el aviso lo da la lista */
    }
  }, [box]);

  const loadList = useCallback(
    async (opts: { quiet?: boolean; page?: number } = {}) => {
      if (!box) return;
      const id = ++reqId.current;
      const p = opts.page ?? 0;
      if (!opts.quiet) {
        if (p === 0) setListBusy(true);
        else setMore(true);
      }
      setListErr("");
      try {
        const r = await api<Page>(`mail/messages?box=${enc(box)}&path=${enc(path)}&page=${p}${query ? `&q=${enc(query)}` : ""}${onlyUnread ? "&unread=1" : ""}`);
        if (id !== reqId.current) return;
        setTotal(r.total);
        if (p === 0 && opts.quiet) {
          // Refresco silencioso: agrega lo nuevo arriba y actualiza estados sin perder lo ya cargado.
          setItems((old) => {
            const fresh = new Map(r.items.map((m) => [m.uid, m]));
            const maxOld = old.reduce((m, x) => Math.max(m, x.uid), 0);
            const added = r.items.filter((m) => m.uid > maxOld);
            const minFresh = r.items.reduce((m, x) => Math.min(m, x.uid), Infinity);
            const kept = old.filter((m) => fresh.has(m.uid) || m.uid < minFresh).map((m) => fresh.get(m.uid) ?? m);
            return [...added, ...kept];
          });
        } else if (p === 0) {
          setItems(r.items);
          setPage(0);
        } else {
          setItems((old) => [...old, ...r.items.filter((m) => !old.some((o) => o.uid === m.uid))]);
          setPage(p);
        }
      } catch (e) {
        if (id === reqId.current && !opts.quiet) setListErr((e as Error).message);
      } finally {
        if (id === reqId.current) {
          setListBusy(false);
          setMore(false);
        }
      }
    },
    [box, path, query, onlyUnread],
  );

  useEffect(() => {
    setFolders([]);
    setPath("INBOX");
    setSel(null);
    setMsg(null);
  }, [box]);
  useEffect(() => {
    loadFolders();
  }, [loadFolders]);
  useEffect(() => {
    setSel(null);
    setMsg(null);
    loadList();
  }, [loadList]);

  // Refresco automático cada 30 s (y al volver a la pestaña).
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      loadList({ quiet: true });
      loadFolders();
    };
    const t = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [loadList, loadFolders]);

  // Entrada escalonada de la lista al cambiar de carpeta o búsqueda.
  useEffect(() => {
    if (listBusy || !listRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(listRef.current.querySelectorAll(":scope > li"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.025, ease: "expo.out", clearProps: "transform" });
  }, [listBusy, path, box, query, onlyUnread]);

  // Búsqueda con pausa.
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);

  const openMsg = useCallback(
    async (uid: number, images = false) => {
      setSel(uid);
      setMsgErr("");
      setMsgBusy(true);
      if (!images) setMsg((m) => (m?.uid === uid ? m : null));
      try {
        const r = await api<Full>(`mail/message?box=${enc(box)}&path=${enc(path)}&uid=${uid}${images ? "&images=1" : ""}`);
        setMsg(r);
        setItems((xs) => xs.map((x) => (x.uid === uid ? { ...x, seen: true } : x)));
        const was = items.find((x) => x.uid === uid);
        if (was && !was.seen) {
          setFolders((fs) => fs.map((f) => (f.path === path ? { ...f, unseen: Math.max(0, f.unseen - 1) } : f)));
          refreshUnseen();
        }
      } catch (e) {
        setMsgErr((e as Error).message);
      } finally {
        setMsgBusy(false);
      }
    },
    [box, path, items, refreshUnseen],
  );

  // ===== Acciones =====
  const act = useCallback(
    async (action: string, uids: number[], to?: string) => {
      const body = JSON.stringify({ box, path, uids, action, to });
      return api("mail/action", { method: "POST", body });
    },
    [box, path],
  );

  const removeFromList = (uid: number) => {
    const idx = items.findIndex((x) => x.uid === uid);
    const next = items[idx + 1] ?? items[idx - 1];
    setItems((xs) => xs.filter((x) => x.uid !== uid));
    setTotal((t) => Math.max(0, t - 1));
    if (sel === uid) {
      if (next && window.matchMedia("(min-width: 64rem)").matches) openMsg(next.uid);
      else {
        setSel(null);
        setMsg(null);
      }
    }
  };

  const quoteOf = (m: Full) => {
    const s = m.from[0];
    const head = `El ${new Date(m.date).toLocaleString("es-BO", { timeZone: "America/La_Paz", dateStyle: "long", timeStyle: "short" })}, ${esc(who(s))} &lt;${esc(s?.address || "")}&gt; escribió:`;
    const original = m.html || textToHtml(m.text);
    return `<br><div>${head}</div><blockquote style="margin:0 0 0 .8ex;border-left:2px solid #cfd6d3;padding-left:1ex">${original}</blockquote>`;
  };

  const replyDraft = async (m: Full, mode: "reply" | "replyAll" | "forward"): Promise<Draft> => {
    const re = (p: string, s: string) => (new RegExp(`^${p}:`, "i").test(s) ? s : `${p}: ${s}`);
    if (mode === "forward") {
      const files: File[] = [];
      let size = 0;
      for (const a of m.attachments) {
        if (size + a.size > 18 * 1024 * 1024) break;
        try {
          const blob = await api<Blob>(`mail/attachment?box=${enc(box)}&path=${enc(path)}&uid=${m.uid}&i=${a.i}`);
          files.push(new File([blob], a.filename, { type: a.contentType }));
          size += a.size;
        } catch {
          /* se omite el adjunto */
        }
      }
      const s = m.from[0];
      const head = `<div>---------- Mensaje reenviado ----------<br>De: ${esc(who(s))} &lt;${esc(s?.address || "")}&gt;<br>Fecha: ${esc(new Date(m.date).toLocaleString("es-BO", { timeZone: "America/La_Paz" }))}<br>Asunto: ${esc(m.subject)}<br>Para: ${esc(m.to.map((a) => a.address).join(", "))}</div><br>`;
      return { title: "Reenviar", subject: re("Rv", m.subject), quote: `<br>${head}${m.html || textToHtml(m.text)}`, files };
    }
    const me = box.toLowerCase();
    const replyTo = (m.replyTo.length ? m.replyTo : m.from).map((a) => a.address).filter((a) => a && a !== me);
    const to = replyTo.length ? replyTo : m.to.map((a) => a.address).filter((a) => a !== me);
    const cc = mode === "replyAll" ? [...m.to, ...m.cc].map((a) => a.address).filter((a) => a && a !== me && !to.includes(a)) : [];
    const lead = leads.find((l) => l.correo && to.includes(l.correo.toLowerCase()));
    return {
      title: mode === "replyAll" ? "Responder a todos" : "Responder",
      to,
      cc,
      subject: re("Re", m.subject),
      quote: quoteOf(m),
      inReplyTo: m.messageId || undefined,
      references: [...m.references, m.messageId].filter(Boolean),
      replyUid: m.uid,
      replyPath: path,
      leadId: lead?.id,
    };
  };

  const onAction = useCallback(
    async (a: ReaderAction) => {
      if (!msg || !sel) return;
      const uid = sel;
      try {
        if (a === "reply" || a === "replyAll" || a === "forward") {
          setDraft(await replyDraft(msg, a));
          return;
        }
        if (a === "star") {
          const cur = items.find((x) => x.uid === uid)?.flagged ?? msg.flagged;
          setItems((xs) => xs.map((x) => (x.uid === uid ? { ...x, flagged: !cur } : x)));
          setMsg((m) => (m ? { ...m, flagged: !cur } : m));
          await act(cur ? "unflag" : "flag", [uid]);
          return;
        }
        if (a === "unread") {
          setItems((xs) => xs.map((x) => (x.uid === uid ? { ...x, seen: false } : x)));
          await act("unseen", [uid]);
          setSel(null);
          setMsg(null);
          loadFolders();
          refreshUnseen();
          return;
        }
        const to = typeof a === "object" ? a.move : a === "archive" ? "archive" : a === "trash" ? "trash" : a === "spam" ? "junk" : "inbox";
        removeFromList(uid);
        await act("move", [uid], to);
        const label = typeof a === "object" ? `Movido a ${folders.find((f) => f.path === a.move)?.name ?? a.move}` : { archive: "Archivado", trash: folder?.key === "trash" ? "Eliminado definitivamente" : "Movido a la papelera", spam: "Marcado como spam", notspam: "Movido a la bandeja de entrada" }[a as string];
        toast({ tone: "ok", title: label || "Listo" });
        loadFolders();
        refreshUnseen();
      } catch (e) {
        toast({ tone: "error", title: "No se pudo completar", body: (e as Error).message });
        loadList({ quiet: true });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [msg, sel, items, folders, folder, act, loadFolders, refreshUnseen, toast, loadList],
  );

  // ===== Redactar desde otras pantallas o por URL =====
  useEffect(() => {
    if (!compose) return;
    const lead = compose.leadId ? leads.find((l) => l.id === compose.leadId) : undefined;
    let html = compose.body ? textToHtml(compose.body) : "";
    let subject = compose.subject || "";
    if (!html && lead) {
      const t = TEMPLATES.find((x) => x.id === (lead.tipo === "test_drive" ? "test-drive" : lead.tipo === "cotizacion" ? "cotizacion" : "seguimiento"))!;
      const ctx = { nombre: lead.nombre, modelo: lead.modelo ? modeloLabel(lead.modelo) : undefined };
      html = t.html(ctx);
      subject = subject || t.subject(ctx);
    }
    setDraft({ to: compose.to ? [compose.to.toLowerCase()] : [], subject, html, leadId: compose.leadId, title: lead ? `Correo a ${lead.nombre} · ${codigoLead(lead.codigo)}` : undefined });
    setCompose(null);
  }, [compose, setCompose, leads]);
  useEffect(() => {
    if (params.get("redactar") === "1") setDraft({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== Atajos de teclado =====
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || draft) return;
      if (t.closest("input,textarea,select,[contenteditable=true],[role=dialog]")) return;
      const idx = items.findIndex((x) => x.uid === sel);
      const go = (n: number) => {
        const m = items[n];
        if (!m) return;
        openMsg(m.uid);
        listRef.current?.querySelector(`[data-uid="${m.uid}"]`)?.scrollIntoView({ block: "nearest" });
      };
      const map: Record<string, () => void> = {
        j: () => go(idx < 0 ? 0 : idx + 1),
        k: () => go(Math.max(0, idx - 1)),
        r: () => onAction("reply"),
        a: () => onAction("replyAll"),
        f: () => onAction("forward"),
        e: () => onAction("archive"),
        "#": () => onAction("trash"),
        s: () => onAction("star"),
        u: () => onAction("unread"),
        c: () => setDraft({}),
        "/": () => searchRef.current?.focus(),
      };
      const fn = map[e.key];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, sel, draft, openMsg, onAction]);

  // ===== Deslizar para actualizar (teléfono) =====
  const touch = useRef<{ y: number; active: boolean }>({ y: 0, active: false });
  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touch.current = { y: e.touches[0].clientY, active: e.currentTarget.scrollTop <= 0 };
  };
  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touch.current.active) return;
    const dy = e.touches[0].clientY - touch.current.y;
    setPull(dy > 0 ? Math.min(90, dy * 0.5) : 0);
  };
  const onTouchEnd = async () => {
    if (pull > 60) {
      setPull(48);
      await Promise.all([loadList({ quiet: true }), loadFolders()]);
    }
    setPull(0);
    touch.current.active = false;
  };

  const leadEmails = useMemo(() => new Set(leads.map((l) => l.correo?.toLowerCase()).filter(Boolean) as string[]), [leads]);
  const isSentFolder = folder?.key === "sent" || folder?.key === "drafts";

  if (!buzones.length)
    return (
      <div className="crm-card">
        <Empty icon="mail" title="No tienes buzones asignados">
          Pide al administrador que te dé acceso a un buzón de correo desde la sección Equipo.
        </Empty>
      </div>
    );

  return (
    <div className="mv-root">
      <div className="mv-top">
        <div className="min-w-0">
          <p className="crm-eyebrow">Correo</p>
          <h1 className="crm-title truncate">{folder?.name ?? "Bandeja de entrada"}</h1>
        </div>
        <div className="flex items-center gap-2">
          {buzones.length > 1 && (
            <label className="relative">
              <span className="sr-only">Buzón</span>
              <select className="crm-select !h-10 !min-h-0 !rounded-full !pl-4 md:min-w-[230px]" value={box} onChange={(e) => setBox(e.target.value)}>
                {buzones.map((b) => (
                  <option key={b.direccion} value={b.direccion}>
                    {b.direccion}
                    {unseen[b.direccion] ? ` (${unseen[b.direccion]})` : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button className="btn btn-primary !h-10 !px-5" onClick={() => setDraft({})}>
            <Icon name="plus" size={17} />
            <span className="hidden sm:inline">Redactar</span>
          </button>
        </div>
      </div>

      <div className={`mv-grid ${sel ? "has-sel" : ""}`}>
        {/* Carpetas */}
        <aside className="mv-folders" aria-label="Carpetas">
          {buzones.length > 1 && (
            <div className="mb-4 hidden flex-col gap-1 lg:flex">
              <p className="crm-label mb-1 px-3">Buzones</p>
              {buzones.map((b) => (
                <button key={b.direccion} className={`mv-box ${b.direccion === box ? "is-active" : ""}`} onClick={() => setBox(b.direccion)}>
                  <Avatar name={b.nombre} color={colorFor(b.direccion)} size={24} />
                  <span className="min-w-0 flex-1 truncate text-left">{b.direccion.split("@")[0]}</span>
                  {!!unseen[b.direccion] && <span className="mv-count">{unseen[b.direccion]}</span>}
                </button>
              ))}
            </div>
          )}
          <p className="crm-label mb-1 hidden px-3 lg:block">Carpetas</p>
          <nav className="mv-folder-list">
            {(folders.length ? folders : [{ path: "INBOX", name: "Bandeja de entrada", key: "inbox", total: 0, unseen: 0 }]).map((f) => (
              <button key={f.path} className={`mv-folder ${f.path === path ? "is-active" : ""}`} onClick={() => { setPath(f.path); setQ(""); setQuery(""); }} aria-current={f.path === path ? "true" : undefined}>
                <Icon name={FOLDER_ICON[f.key] || "folder"} size={17} />
                <span className="min-w-0 flex-1 truncate text-left">{f.name}</span>
                {f.unseen > 0 && f.key !== "sent" && f.key !== "trash" && <span className="mv-count">{f.unseen}</span>}
              </button>
            ))}
          </nav>
          <div className="mt-auto hidden px-3 pt-6 text-[length:var(--text-xs)] text-dim lg:block">
            <p className="truncate">{box}</p>
            <p className="mt-1">
              <kbd className="crm-kbd">c</kbd> redactar · <kbd className="crm-kbd">/</kbd> buscar
            </p>
          </div>
        </aside>

        {/* Lista */}
        <section className="mv-list" aria-label="Mensajes">
          <div className="mv-list-head">
            <div className="mv-search">
              <Icon name="search" size={16} className="text-muted" />
              <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en el correo" aria-label="Buscar en el correo" onKeyDown={(e) => e.key === "Escape" && (setQ(""), (e.target as HTMLInputElement).blur())} />
              {q && (
                <button className="text-muted hover:text-ink" onClick={() => setQ("")} aria-label="Limpiar búsqueda">
                  <Icon name="x" size={15} />
                </button>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <button className="crm-chip !h-8" aria-pressed={onlyUnread} onClick={() => setOnlyUnread(!onlyUnread)}>
                <span className="size-1.5 rounded-full bg-[var(--color-accent)]" />
                Solo no leídos
              </button>
              <span className="text-[length:var(--text-xs)] text-muted tabular-nums">
                {total} {total === 1 ? "mensaje" : "mensajes"}
              </span>
              <button className="crm-icon-btn" onClick={() => { loadList(); loadFolders(); }} aria-label="Actualizar" title="Actualizar">
                <Icon name="refresh" size={16} className={listBusy ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          <div className="mv-list-scroll crm-scroll" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
            <div className="mv-pull" style={{ height: pull }} aria-hidden={pull === 0}>
              {pull > 0 && (pull > 60 || pull === 48 ? <Spinner size={16} /> : <Icon name="down" size={16} />)}
            </div>
            {listBusy ? (
              <ul className="flex flex-col">
                {Array.from({ length: 8 }).map((_, i) => (
                  <li key={i} className="flex gap-3 border-b border-[var(--line-soft)] px-4 py-4">
                    <div className="crm-skel size-9 shrink-0 rounded-full" />
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="crm-skel h-3.5 w-1/2" />
                      <div className="crm-skel h-3 w-4/5" />
                      <div className="crm-skel h-3 w-3/5" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : listErr ? (
              <Empty icon="spam" title="No se pudo cargar el correo">
                {listErr}
                <button className="crm-btn-sm mx-auto mt-4" onClick={() => loadList()}>
                  Reintentar
                </button>
              </Empty>
            ) : items.length === 0 ? (
              <Empty icon={query ? "search" : FOLDER_ICON[folder?.key || "inbox"]} title={query ? "Sin resultados" : onlyUnread ? "Todo leído" : "Carpeta vacía"}>
                {query ? `No encontramos correos con “${query}”.` : onlyUnread ? "No hay correos sin leer aquí." : "Los correos aparecerán aquí."}
              </Empty>
            ) : (
              <>
                <ul ref={listRef} className="flex flex-col">
                  {items.map((m) => {
                    const other = isSentFolder ? m.to[0] : m.from[0];
                    const isLead = !!other && leadEmails.has(other.address);
                    return (
                      <li key={m.uid} data-uid={m.uid}>
                        <button className={`mv-item ${m.uid === sel ? "is-sel" : ""} ${m.seen ? "" : "is-unread"}`} onClick={() => openMsg(m.uid)}>
                          <span className="relative">
                            <Avatar name={who(other)} color={colorFor(other?.address || "")} size={36} />
                            {!m.seen && <span className="mv-dot" aria-label="No leído" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline gap-2">
                              <span className="mv-from truncate">
                                {isSentFolder && <span className="font-normal text-muted">Para: </span>}
                                {who(other)}
                              </span>
                              {isLead && <span className="mv-leadtag">Lead</span>}
                              <span className="ml-auto shrink-0 text-[length:var(--text-xs)] text-muted tabular-nums">{listDate(m.date)}</span>
                            </span>
                            <span className="mv-subject truncate">{m.subject}</span>
                            <span className="mv-preview">{m.preview || " "}</span>
                          </span>
                          <span className="flex flex-col items-center gap-1.5 pt-0.5 text-muted">
                            {m.flagged && <Icon name="star" size={14} className="text-[oklch(84%_0.13_85)]" />}
                            {m.attachment && <Icon name="clip" size={14} />}
                            {m.answered && <Icon name="reply" size={14} />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {items.length < total && (
                  <div className="p-4">
                    <button className="crm-btn-sm w-full justify-center" onClick={() => loadList({ page: page + 1 })} disabled={more}>
                      {more ? <Spinner size={14} /> : <Icon name="down" size={15} />}
                      Cargar más ({total - items.length})
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Lector */}
        <section className="mv-reader" aria-label="Lectura">
          <Reader
            box={box}
            folder={folder}
            folders={folders}
            msg={msg}
            loading={msgBusy}
            error={msgErr}
            flagged={items.find((x) => x.uid === sel)?.flagged ?? msg?.flagged ?? false}
            onAction={onAction}
            onBack={() => { setSel(null); setMsg(null); }}
            onReloadImages={() => sel && openMsg(sel, true)}
          />
        </section>
      </div>

      {draft && (
        <Compose
          key={JSON.stringify([draft.title, draft.subject, draft.replyUid])}
          box={box}
          draft={draft}
          onClose={() => setDraft(null)}
          onSent={() => {
            if (folder?.key === "sent") loadList({ quiet: true });
            loadFolders();
          }}
        />
      )}
    </div>
  );
}
