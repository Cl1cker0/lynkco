"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { crmBase, fmtDate, supa, timeAgo, waLink } from "@/lib/crm/client";
import { ESTADOS, FORMA_COMPRA, MOTIVOS_PERDIDA, canalLabel, codigoLead, estadoInfo, modeloLabel, tipoLabel, versionLabel, type Evento, type Lead } from "@/lib/crm/constants";
import { gsap } from "@/lib/gsap";
import { useCrm } from "./CrmApp";
import { Avatar, Icon, Spinner, Tag } from "./ui";

// Ficha del lead: estado, asesor, contacto en un clic, datos, origen de marketing e historial.

const KINDS = [
  { id: "nota", label: "Nota", icon: "note" },
  { id: "llamada", label: "Llamada", icon: "phone" },
  { id: "whatsapp", label: "WhatsApp", icon: "whatsapp" },
  { id: "reunion", label: "Reunión", icon: "calendar" },
] as const;

export function LeadDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const [mounted, setMounted] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) setMounted(id);
    else if (mounted && panel.current) {
      gsap.to(panel.current, { xPercent: 100, duration: 0.45, ease: "expo.in", onComplete: () => setMounted(null) });
      gsap.to(scrim.current, { opacity: 0, duration: 0.35 });
    } else setMounted(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // onClose cambia de identidad en cada render (p. ej. al guardar un cambio del lead):
  // se guarda en una ref para que la animación de entrada corra solo al abrir otro lead.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  const close = useCallback(() => closeRef.current(), []);

  useEffect(() => {
    if (!mounted || !panel.current) return;
    gsap.killTweensOf([panel.current, scrim.current]);
    gsap.fromTo(panel.current, { xPercent: 100 }, { xPercent: 0, duration: 0.7, ease: "expo.out" });
    gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.from(panel.current.querySelectorAll(".dr-in"), { y: 14, opacity: 0, duration: 0.7, stagger: 0.04, ease: "expo.out", delay: 0.12 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector(".crm-modal") && closeRef.current();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted]);

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <>
      <div ref={scrim} className="crm-drawer-scrim" onClick={close} />
      <aside ref={panel} className="crm-drawer" role="dialog" aria-modal="true" aria-label="Detalle del lead">
        <DrawerBody id={mounted} onClose={close} />
      </aside>
    </>,
    document.body,
  );
}

function DrawerBody({ id, onClose }: { id: string; onClose: () => void }) {
  const { leads, equipo, perfil, patchLead, toast, setCompose } = useCrm();
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(leads.find((l) => l.id === id) ?? null);
  const [eventos, setEventos] = useState<Evento[] | null>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("nota");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => {
    const l = leads.find((x) => x.id === id);
    if (l) setLead(l);
  }, [leads, id]);
  useEffect(() => {
    if (lead) return;
    supa().from("leads").select("*").eq("id", id).single().then(({ data }) => data && setLead(data as Lead));
  }, [id, lead]);

  const loadEventos = useCallback(async () => {
    const { data } = await supa().from("lead_eventos").select("*").eq("lead_id", id).order("created_at", { ascending: false });
    setEventos((data as Evento[]) || []);
  }, [id]);
  useEffect(() => {
    loadEventos();
    const ch = supa()
      .channel(`lead-${id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "lead_eventos", filter: `lead_id=eq.${id}` }, () => loadEventos())
      .subscribe();
    return () => {
      supa().removeChannel(ch);
    };
  }, [id, loadEventos]);

  if (!lead)
    return (
      <div className="grid flex-1 place-items-center">
        <Spinner size={22} />
      </div>
    );

  const who = (uid: string | null | undefined) => equipo.find((p) => p.id === uid);
  const a = who(lead.asignado_a);
  const first = lead.nombre.split(" ")[0];
  const me = perfil.nombre.split(" ")[0];
  const modelo = lead.modelo ? `Lynk & Co ${modeloLabel(lead.modelo)}` : "Lynk & Co";
  const waText = `Hola ${first}, te saluda ${me} de Lynk & Co Bolivia. Recibimos tu solicitud de ${tipoLabel(lead.tipo).toLowerCase()} del ${modelo}. ¿Cuándo te viene bien que coordinemos?`;
  const estado = estadoInfo(lead.estado);
  const curIdx = ESTADOS.findIndex((e) => e.id === lead.estado);

  async function log(tipo: string, texto: string, datos: Record<string, unknown> = {}) {
    const { error } = await supa().from("lead_eventos").insert({ lead_id: id, autor: perfil.id, tipo, texto: texto || null, datos });
    if (error) toast({ tone: "error", title: "No se pudo registrar", body: error.message });
    return !error;
  }

  // Al contactar por primera vez, el lead pasa a "Contactado" (con opción de deshacer).
  async function contacted(tipo: "whatsapp" | "llamada") {
    await log(tipo, tipo === "whatsapp" ? "Abrió WhatsApp con el cliente" : "Llamó al cliente");
    if (lead!.estado === "nuevo") {
      await patchLead(id, { estado: "contactado" });
      toast({ tone: "ok", title: "Marcado como contactado", action: { label: "Deshacer", run: () => patchLead(id, { estado: "nuevo" }) } });
    }
  }

  async function addEvento() {
    if (!text.trim()) return;
    setSaving(true);
    if (await log(kind, text.trim())) setText("");
    setSaving(false);
  }

  async function remove() {
    const { error } = await supa().from("leads").delete().eq("id", id);
    if (error) return toast({ tone: "error", title: "No se pudo eliminar", body: error.message });
    toast({ tone: "ok", title: "Lead eliminado" });
    onClose();
  }

  const emailLead = () => {
    setCompose({ to: lead.correo || "", subject: `Lynk & Co Bolivia · ${tipoLabel(lead.tipo)} ${modelo}`, leadId: lead.id, body: "" });
    onClose();
    router.push(`${crmBase()}/correo`);
  };

  const o = lead.origen || {};
  const origenRows = [
    ["utm_source", o.utm_source],
    ["utm_medium", o.utm_medium],
    ["utm_campaign", o.utm_campaign],
    ["utm_content", o.utm_content],
    ["Primer toque", o.primer_toque],
    ["Página de entrada", o.pagina_entrada],
    ["Página del formulario", o.pagina_envio],
    ["Referrer", o.referrer],
    ["Google Ads (gclid)", o.gclid ? "Sí" : ""],
    ["Meta (fbclid)", o.fbclid ? "Sí" : ""],
  ].filter(([, v]) => v);

  return (
    <>
      <header className="flex items-start gap-4 border-b border-[var(--line)] px-6 pb-5 pt-6">
        <div className="min-w-0 flex-1">
          <p className="dr-in crm-code">{codigoLead(lead.codigo)} · recibido {fmtDate(lead.created_at)}</p>
          <h2 className="dr-in mt-2 text-[length:var(--text-2xl)] font-light leading-tight tracking-[-0.02em]">{lead.nombre}</h2>
          <div className="dr-in mt-3 flex flex-wrap items-center gap-2">
            <Tag tone={lead.tipo === "test_drive" ? "accent" : "plain"}>{tipoLabel(lead.tipo)}</Tag>
            <Tag>{modelo}{lead.version ? ` · ${versionLabel(lead.modelo, lead.version)}` : ""}</Tag>
            {lead.ciudad && <Tag><Icon name="pin" size={12} />{lead.ciudad}</Tag>}
          </div>
        </div>
        <button className="crm-icon-btn -mr-2" onClick={onClose} aria-label="Cerrar">
          <Icon name="x" />
        </button>
      </header>

      <div className="crm-scroll flex-1 overflow-y-auto px-6 pb-10 pt-5">
        <div className="dr-in grid grid-cols-3 gap-2">
          <a className={`crm-btn-sm justify-center ${lead.celular ? "" : "pointer-events-none opacity-40"}`} href={waLink(lead.celular, waText)} target="_blank" rel="noopener noreferrer" onClick={() => contacted("whatsapp")}>
            <Icon name="whatsapp" size={16} /> WhatsApp
          </a>
          <a className={`crm-btn-sm justify-center ${lead.celular ? "" : "pointer-events-none opacity-40"}`} href={lead.celular ? `tel:+591${lead.celular.replace(/\D/g, "").replace(/^591/, "")}` : undefined} onClick={() => contacted("llamada")}>
            <Icon name="phone" size={16} /> Llamar
          </a>
          <button className="crm-btn-sm justify-center" disabled={!lead.correo} onClick={emailLead}>
            <Icon name="mail" size={16} /> Correo
          </button>
        </div>

        <section className="dr-in mt-6">
          <p className="crm-label mb-2.5">Estado</p>
          <div className="crm-steps" role="radiogroup" aria-label="Estado del lead">
            {ESTADOS.map((e, i) => (
              <button
                key={e.id}
                role="radio"
                aria-checked={lead.estado === e.id}
                className={`crm-step ${i < curIdx && lead.estado !== "perdido" ? "is-done" : ""} ${lead.estado === e.id ? "is-current" : ""}`}
                style={{ ["--pc" as string]: e.color }}
                onClick={() => patchLead(id, { estado: e.id, ...(e.id !== "perdido" ? { motivo_perdida: null } : {}) })}
              >
                {e.label}
              </button>
            ))}
          </div>
          {lead.estado === "perdido" && (
            <select className="crm-select mt-3" value={lead.motivo_perdida || ""} onChange={(e) => patchLead(id, { motivo_perdida: e.target.value || null })} aria-label="Motivo de pérdida">
              <option value="">¿Por qué se perdió?</option>
              {MOTIVOS_PERDIDA.map((m) => <option key={m}>{m}</option>)}
            </select>
          )}
        </section>

        <section className="dr-in mt-6">
          <p className="crm-label mb-2.5">Asesor asignado</p>
          <label className="crm-card relative flex items-center gap-3 px-4 py-3 transition-colors hover:border-[var(--line)]">
            {a ? <Avatar name={a.nombre} color={a.color} size={34} /> : <span className="grid size-[34px] place-items-center rounded-full border border-dashed border-[var(--color-field-edge)] text-muted"><Icon name="userPlus" size={16} /></span>}
            <span className="flex-1">
              <span className="block font-bold">{a?.nombre ?? "Sin asignar"}</span>
              <span className="block text-[length:var(--text-xs)] text-muted">{a ? "Toca para cambiar" : "Elige quién atiende a este cliente"}</span>
            </span>
            <Icon name="down" size={16} className="text-muted" />
            <select className="absolute inset-0 cursor-pointer opacity-0" value={lead.asignado_a || ""} onChange={(e) => patchLead(id, { asignado_a: e.target.value || null })} aria-label="Asignar asesor">
              <option value="">Sin asignar</option>
              {equipo.filter((p) => p.activo || p.id === lead.asignado_a).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </label>
          {!a && (
            <button className="mt-2 text-[length:var(--text-sm)] text-[var(--color-accent)] hover:underline" onClick={() => patchLead(id, { asignado_a: perfil.id })}>
              Asignármelo
            </button>
          )}
        </section>

        <section className="dr-in mt-6">
          <p className="crm-label mb-2.5">Datos del cliente</p>
          <dl className="crm-dl">
            <div><dt>Celular</dt><dd>{lead.celular ? <a className="link-underline" href={`tel:+591${lead.celular}`}>{lead.celular}</a> : "—"}</dd></div>
            <div><dt>Correo</dt><dd>{lead.correo || "—"}</dd></div>
            <div><dt>Modelo</dt><dd>{modelo}</dd></div>
            <div><dt>Versión</dt><dd>{versionLabel(lead.modelo, lead.version)}</dd></div>
            <div><dt>Ciudad</dt><dd>{lead.ciudad || "—"}</dd></div>
            <div><dt>Tipo de consulta</dt><dd>{tipoLabel(lead.tipo)}</dd></div>
            {(lead.fecha_preferida || lead.hora_preferida) && (
              <>
                <div><dt>Fecha preferida</dt><dd>{lead.fecha_preferida ? fmtDate(lead.fecha_preferida + "T12:00:00", { weekday: "long", day: "numeric", month: "long" }) : "—"}</dd></div>
                <div><dt>Hora preferida</dt><dd>{lead.hora_preferida || "—"}</dd></div>
              </>
            )}
            {lead.forma_compra && <div><dt>Forma de compra</dt><dd>{FORMA_COMPRA[lead.forma_compra] ?? lead.forma_compra}</dd></div>}
            {lead.parte_pago && <div><dt>Auto en parte de pago</dt><dd>{lead.parte_pago}</dd></div>}
            <div><dt>Recibido</dt><dd>{fmtDate(lead.created_at, { dateStyle: "long", timeStyle: "short" })}</dd></div>
            <div><dt>Último contacto</dt><dd>{lead.ultimo_contacto ? timeAgo(lead.ultimo_contacto) : "Aún no"}</dd></div>
          </dl>
          {lead.comentarios && <p className="crm-card mt-3 whitespace-pre-wrap px-4 py-3 text-[length:var(--text-sm)] leading-relaxed text-ink-2">“{lead.comentarios}”</p>}
        </section>

        <section className="dr-in mt-6">
          <p className="crm-label mb-2.5">Origen de marketing</p>
          <div className="crm-card px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[length:var(--text-lg)]">{lead.fuente}</p>
                <p className="text-[length:var(--text-xs)] text-muted">Canal: {canalLabel(lead.canal)}</p>
              </div>
              <Icon name="trend" size={22} className="text-[var(--color-accent)]" />
            </div>
            {origenRows.length > 0 && (
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-[var(--line-soft)] pt-3 text-[length:var(--text-xs)]">
                {origenRows.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted">{k}</dt>
                    <dd className="truncate text-ink-2" title={String(v)}>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        <section className="dr-in mt-6">
          <p className="crm-label mb-2.5">Actividad</p>
          <div className="crm-card p-3">
            <div className="flex flex-wrap gap-1">
              {KINDS.map((k) => (
                <button key={k.id} className={`crm-btn-sm !h-8 !px-3 ${kind === k.id ? "is-on" : "!border-transparent"}`} onClick={() => setKind(k.id)}>
                  <Icon name={k.icon} size={14} /> {k.label}
                </button>
              ))}
            </div>
            <textarea
              className="crm-textarea mt-2 !min-h-[76px] !border-transparent !bg-transparent"
              placeholder={kind === "nota" ? "Escribe una nota interna…" : kind === "llamada" ? "¿Qué se habló en la llamada?" : kind === "whatsapp" ? "Resumen de la conversación…" : "Detalles de la reunión o visita…"}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && addEvento()}
            />
            <div className="flex justify-end">
              <button className="crm-btn-sm primary" onClick={addEvento} disabled={saving || !text.trim()}>{saving ? <Spinner size={14} /> : "Guardar"}</button>
            </div>
          </div>

          <ol className="crm-timeline mt-6">
            {eventos === null && <li className="crm-skel h-10" />}
            {eventos?.map((ev) => {
              const au = who(ev.autor);
              const d = ev.datos as Record<string, string>;
              let title: string;
              let icon = "note";
              switch (ev.tipo) {
                case "creado":
                  title = `Lead recibido · ${canalLabel(d.canal || "web")}${d.fuente ? ` · ${d.fuente}` : ""}`;
                  icon = "bolt";
                  break;
                case "estado":
                  title = `${estadoInfo(d.de).label} → ${estadoInfo(d.a).label}${d.motivo ? ` (${d.motivo})` : ""}`;
                  icon = "right";
                  break;
                case "asignado":
                  title = d.a ? `Asignado a ${who(d.a)?.nombre ?? "un asesor"}` : "Se quitó el asesor";
                  icon = "userPlus";
                  break;
                case "correo":
                  title = `Correo enviado${ev.texto ? `: ${ev.texto}` : ""}`;
                  icon = "mail";
                  break;
                default:
                  title = KINDS.find((k) => k.id === ev.tipo)?.label ?? ev.tipo;
                  icon = KINDS.find((k) => k.id === ev.tipo)?.icon ?? "note";
              }
              return (
                <li key={ev.id} className="relative">
                  <span className="crm-tl-dot" style={ev.tipo === "estado" ? { color: estadoInfo(d.a).color, borderColor: estadoInfo(d.a).color } : undefined}>
                    <Icon name={icon} size={10} stroke={2} />
                  </span>
                  <p className="text-[length:var(--text-sm)]">
                    <span className={ev.tipo === "nota" || ev.tipo === "llamada" || ev.tipo === "whatsapp" || ev.tipo === "reunion" ? "font-bold" : ""}>{title}</span>
                  </p>
                  {ev.texto && ev.tipo !== "correo" && <p className="mt-1 whitespace-pre-wrap text-[length:var(--text-sm)] text-ink-2">{ev.texto}</p>}
                  <p className="mt-1 flex items-center gap-1.5 text-[length:var(--text-xs)] text-muted">
                    {au ? au.nombre : ev.tipo === "creado" ? "Sitio web" : "Sistema"} · {fmtDate(ev.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    {ev.tipo === "nota" && ev.autor === perfil.id && (
                      <button className="ml-1 text-dim hover:text-[var(--color-error)]" onClick={async () => { await supa().from("lead_eventos").delete().eq("id", ev.id); loadEventos(); }} aria-label="Borrar nota">
                        · borrar
                      </button>
                    )}
                  </p>
                </li>
              );
            })}
          </ol>
        </section>

        {perfil.rol === "admin" && (
          <section className="dr-in mt-10 border-t border-[var(--line-soft)] pt-5">
            {confirmDel ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[length:var(--text-sm)] text-ink-2">¿Eliminar este lead y su historial?</span>
                <button className="crm-btn-sm danger" onClick={remove}>Sí, eliminar</button>
                <button className="crm-btn-sm" onClick={() => setConfirmDel(false)}>Cancelar</button>
              </div>
            ) : (
              <button className="flex items-center gap-2 text-[length:var(--text-sm)] text-muted hover:text-[var(--color-error)]" onClick={() => setConfirmDel(true)}>
                <Icon name="trash" size={15} /> Eliminar lead
              </button>
            )}
          </section>
        )}
        <span className="sr-only">Estado actual: {estado.label}</span>
      </div>
    </>
  );
}
