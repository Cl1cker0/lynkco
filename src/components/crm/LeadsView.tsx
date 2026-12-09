"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CIUDADES, ESTADOS, MODELOS, TIPOS, codigoLead, modeloLabel, tipoLabel, versionLabel, type Estado, type Lead } from "@/lib/crm/constants";
import { fmtDate, timeAgo } from "@/lib/crm/client";
import { gsap } from "@/lib/gsap";
import { useCrm } from "./CrmApp";
import { exportLeads } from "./exportLeads";
import { NewLead } from "./NewLead";
import { PageHead } from "./Shell";
import { Avatar, Empty, EstadoPill, Icon, Spinner, Tag } from "./ui";

// Leads: filtros guardados en la URL, tabla o tablero (arrastrar entre estados), acciones masivas y exportación a Excel.

type Sort = { key: "created_at" | "nombre" | "estado" | "codigo"; dir: 1 | -1 };
const PAGE = 60;

export function LeadsView() {
  const { leads, leadsReady, equipo, perfil, openLead, patchLead, toast } = useCrm();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState<"tabla" | "tablero">("tabla");
  const [sort, setSort] = useState<Sort>({ key: "created_at", dir: -1 });
  const [limit, setLimit] = useState(PAGE);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const known = useRef<Set<string>>(new Set());
  const tbody = useRef<HTMLTableSectionElement>(null);

  const f = {
    q: sp.get("q") || "",
    estado: (sp.get("estado") || "").split(",").filter(Boolean),
    tipo: sp.get("tipo") || "",
    modelo: sp.get("modelo") || "",
    ciudad: sp.get("ciudad") || "",
    fuente: sp.get("fuente") || "",
    asesor: sp.get("asesor") || "",
    desde: sp.get("desde") || "",
    hasta: sp.get("hasta") || "",
  };
  const setParam = (patch: Record<string, string>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) v ? n.set(k, v) : n.delete(k);
    n.delete("lead");
    router.replace(`${pathname}${n.size ? "?" + n.toString() : ""}`, { scroll: false });
    setLimit(PAGE);
  };

  useEffect(() => {
    const v = localStorage.getItem("lk-crm-view");
    if (v === "tablero" || v === "tabla") setView(v);
  }, []);
  const switchView = (v: "tabla" | "tablero") => {
    setView(v);
    try {
      localStorage.setItem("lk-crm-view", v);
    } catch {}
  };

  // Abrir un lead desde un enlace (correo de aviso: ?lead=<id>).
  useEffect(() => {
    const id = sp.get("lead");
    if (!id) return;
    openLead(id);
    // Se quita del enlace para que no vuelva a abrirse al cerrar o al cambiar filtros.
    const n = new URLSearchParams(sp.toString());
    n.delete("lead");
    router.replace(`${pathname}${n.size ? "?" + n.toString() : ""}`, { scroll: false });
  }, [sp, openLead, router, pathname]);

  const fuentes = useMemo(() => [...new Set(leads.map((l) => l.fuente))].sort(), [leads]);
  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const d0 = f.desde ? new Date(f.desde + "T00:00:00-04:00").getTime() : 0;
    const d1 = f.hasta ? new Date(f.hasta + "T23:59:59-04:00").getTime() : Infinity;
    const out = leads.filter((l) => {
      if (f.estado.length && !f.estado.includes(l.estado)) return false;
      if (f.tipo && l.tipo !== f.tipo) return false;
      if (f.modelo && l.modelo !== f.modelo) return false;
      if (f.ciudad && l.ciudad !== f.ciudad) return false;
      if (f.fuente && l.fuente !== f.fuente) return false;
      if (f.asesor === "mios" && l.asignado_a !== perfil.id) return false;
      if (f.asesor === "ninguno" && l.asignado_a) return false;
      if (f.asesor && !["mios", "ninguno"].includes(f.asesor) && l.asignado_a !== f.asesor) return false;
      const t = new Date(l.created_at).getTime();
      if (t < d0 || t > d1) return false;
      if (q && ![l.nombre, l.celular, l.correo, l.ciudad, l.comentarios, codigoLead(l.codigo), l.fuente].some((v) => v && String(v).toLowerCase().includes(q))) return false;
      return true;
    });
    const order = ESTADOS.map((e) => e.id as string);
    return out.sort((a, b) => {
      const k = sort.key;
      const va = k === "estado" ? order.indexOf(a.estado) : k === "created_at" ? new Date(a.created_at).getTime() : a[k];
      const vb = k === "estado" ? order.indexOf(b.estado) : k === "created_at" ? new Date(b.created_at).getTime() : b[k];
      return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leads, sp, sort, perfil.id]);

  // Destello en filas que llegan en vivo.
  useEffect(() => {
    if (!leadsReady) return;
    const fresh = leads.filter((l) => !known.current.has(l.id)).map((l) => l.id);
    if (known.current.size)
      fresh.forEach((id) => tbody.current?.querySelector(`[data-id="${id}"]`)?.classList.add("flash"));
    leads.forEach((l) => known.current.add(l.id));
  }, [leads, leadsReady]);

  useEffect(() => {
    if (!tbody.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(tbody.current.querySelectorAll("tr"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.012, ease: "expo.out", clearProps: "all" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, leadsReady, sp]);

  const counts = useMemo(() => Object.fromEntries(ESTADOS.map((e) => [e.id, leads.filter((l) => l.estado === e.id).length])), [leads]);
  const activeFilters = [f.tipo, f.modelo, f.ciudad, f.fuente, f.asesor, f.desde, f.hasta].filter(Boolean).length;
  const toggleEstado = (id: string) => setParam({ estado: (f.estado.includes(id) ? f.estado.filter((x) => x !== id) : [...f.estado, id]).join(",") });
  const sortBy = (key: Sort["key"]) => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === "created_at" ? -1 : 1 }));
  const who = (id: string | null) => equipo.find((p) => p.id === id);

  async function bulk(patch: Partial<Lead>) {
    const ids = [...sel];
    await Promise.all(ids.map((id) => patchLead(id, patch)));
    toast({ tone: "ok", title: `${ids.length} lead${ids.length > 1 ? "s" : ""} actualizado${ids.length > 1 ? "s" : ""}` });
    setSel(new Set());
  }

  async function doExport() {
    setExporting(true);
    try {
      const rows = sel.size ? filtered.filter((l) => sel.has(l.id)) : filtered;
      await exportLeads(rows, equipo);
      toast({ tone: "ok", title: "Excel descargado", body: `${rows.length} leads` });
    } catch {
      toast({ tone: "error", title: "No se pudo exportar" });
    }
    setExporting(false);
  }

  return (
    <div>
      <PageHead eyebrow={`${filtered.length} de ${leads.length} leads`} title="Leads">
        <div className="crm-seg" role="group" aria-label="Vista">
          <button aria-pressed={view === "tabla"} onClick={() => switchView("tabla")}><Icon name="list" size={15} /> Tabla</button>
          <button aria-pressed={view === "tablero"} onClick={() => switchView("tablero")}><Icon name="kanban" size={15} /> Tablero</button>
        </div>
        <button className="crm-btn-sm" onClick={doExport} disabled={exporting || !filtered.length}>
          {exporting ? <Spinner size={14} /> : <Icon name="download" size={16} />} Excel
        </button>
        <button className="crm-btn-sm primary" onClick={() => setNewOpen(true)}><Icon name="plus" size={16} /> Nuevo lead</button>
      </PageHead>

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1 sm:max-w-[340px]">
            <Icon name="search" size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input className="crm-input !rounded-full !pl-10" placeholder="Buscar nombre, celular, código…" defaultValue={f.q} onChange={(e) => setParam({ q: e.target.value })} aria-label="Buscar leads" />
          </label>
          <button className={`crm-btn-sm ${showFilters || activeFilters ? "is-on" : ""}`} onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
            <Icon name="filter" size={15} /> Filtros{activeFilters ? ` · ${activeFilters}` : ""}
          </button>
          <button className={`crm-btn-sm ${f.asesor === "mios" ? "is-on" : ""}`} onClick={() => setParam({ asesor: f.asesor === "mios" ? "" : "mios" })}>Mis leads</button>
          <button className={`crm-btn-sm ${f.asesor === "ninguno" ? "is-on" : ""}`} onClick={() => setParam({ asesor: f.asesor === "ninguno" ? "" : "ninguno" })}>Sin asignar</button>
          {(activeFilters > 0 || f.estado.length > 0 || f.q) && (
            <button className="text-[length:var(--text-sm)] text-muted hover:text-ink" onClick={() => router.replace(pathname, { scroll: false })}>Limpiar</button>
          )}
        </div>
        <div className="crm-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {ESTADOS.map((e) => (
            <button key={e.id} className="crm-chip" style={{ ["--pc" as string]: e.color }} aria-pressed={f.estado.includes(e.id)} onClick={() => toggleEstado(e.id)}>
              <span className="size-2 rounded-full" style={{ background: e.color }} />
              {e.label}
              <span className="n">{counts[e.id]}</span>
            </button>
          ))}
        </div>
        {showFilters && (
          <div className="crm-card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            <select className="crm-select" value={f.tipo} onChange={(e) => setParam({ tipo: e.target.value })} aria-label="Tipo">
              <option value="">Todos los tipos</option>
              {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
            <select className="crm-select" value={f.modelo} onChange={(e) => setParam({ modelo: e.target.value })} aria-label="Modelo">
              <option value="">Todos los modelos</option>
              {MODELOS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
            <select className="crm-select" value={f.ciudad} onChange={(e) => setParam({ ciudad: e.target.value })} aria-label="Ciudad">
              <option value="">Todas las ciudades</option>
              {CIUDADES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className="crm-select" value={f.fuente} onChange={(e) => setParam({ fuente: e.target.value })} aria-label="Fuente">
              <option value="">Todas las fuentes</option>
              {fuentes.map((x) => <option key={x}>{x}</option>)}
            </select>
            <select className="crm-select" value={f.asesor} onChange={(e) => setParam({ asesor: e.target.value })} aria-label="Asesor">
              <option value="">Todos los asesores</option>
              <option value="mios">Mis leads</option>
              <option value="ninguno">Sin asignar</option>
              {equipo.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
            <input type="date" className="crm-input" value={f.desde} onChange={(e) => setParam({ desde: e.target.value })} aria-label="Desde" />
            <input type="date" className="crm-input" value={f.hasta} onChange={(e) => setParam({ hasta: e.target.value })} aria-label="Hasta" />
          </div>
        )}
      </div>

      {sel.size > 0 && (
        <div className="crm-card sticky top-3 z-20 mb-3 flex flex-wrap items-center gap-2 px-4 py-3 shadow-[0_20px_50px_-20px_black]">
          <span className="mr-2 text-[length:var(--text-sm)]"><strong>{sel.size}</strong> seleccionados</span>
          <select className="crm-select !w-auto !min-h-9" value="" onChange={(e) => e.target.value && bulk({ asignado_a: e.target.value === "-" ? null : e.target.value })} aria-label="Asignar seleccionados">
            <option value="">Asignar a…</option>
            <option value="-">Quitar asesor</option>
            {equipo.filter((p) => p.activo).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
          <select className="crm-select !w-auto !min-h-9" value="" onChange={(e) => e.target.value && bulk({ estado: e.target.value as Estado })} aria-label="Cambiar estado">
            <option value="">Cambiar estado…</option>
            {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
          <button className="crm-btn-sm" onClick={doExport}><Icon name="download" size={15} /> Exportar</button>
          <button className="ml-auto text-[length:var(--text-sm)] text-muted hover:text-ink" onClick={() => setSel(new Set())}>Cancelar</button>
        </div>
      )}

      {!leadsReady ? (
        <div className="flex flex-col gap-2">{Array.from({ length: 8 }, (_, i) => <div key={i} className="crm-skel h-14" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="crm-card">
          <Empty icon="search" title={leads.length ? "Ningún lead coincide" : "Aún no hay leads"}>
            {leads.length ? "Prueba con otros filtros o limpia la búsqueda." : "Los test drives y cotizaciones de lynkco.bo llegarán aquí en tiempo real."}
          </Empty>
        </div>
      ) : view === "tabla" ? (
        <div className="crm-card crm-scroll overflow-x-auto">
          <table className="crm-table min-w-[980px]">
            <thead>
              <tr>
                <th className="w-10">
                  <input type="checkbox" aria-label="Seleccionar todos" checked={sel.size > 0 && filtered.slice(0, limit).every((l) => sel.has(l.id))} onChange={(e) => setSel(e.target.checked ? new Set(filtered.slice(0, limit).map((l) => l.id)) : new Set())} className="accent-[var(--color-accent)]" />
                </th>
                <th><button onClick={() => sortBy("codigo")}>Código</button></th>
                <th><button onClick={() => sortBy("created_at")}>Fecha {sort.key === "created_at" && (sort.dir === -1 ? "↓" : "↑")}</button></th>
                <th><button onClick={() => sortBy("nombre")}>Cliente {sort.key === "nombre" && (sort.dir === 1 ? "↓" : "↑")}</button></th>
                <th>Tipo</th>
                <th>Modelo</th>
                <th>Ciudad</th>
                <th>Fuente</th>
                <th>Asesor</th>
                <th><button onClick={() => sortBy("estado")}>Estado</button></th>
              </tr>
            </thead>
            <tbody ref={tbody}>
              {filtered.slice(0, limit).map((l) => {
                const a = who(l.asignado_a);
                return (
                  <tr key={l.id} data-id={l.id} className={l.estado === "nuevo" ? "is-new" : ""} onClick={() => openLead(l.id)}>
                    <td onClick={(e) => e.stopPropagation()}>
                      <input type="checkbox" aria-label={`Seleccionar ${l.nombre}`} checked={sel.has(l.id)} onChange={(e) => { const n = new Set(sel); e.target.checked ? n.add(l.id) : n.delete(l.id); setSel(n); }} className="accent-[var(--color-accent)]" />
                    </td>
                    <td className="crm-code">{codigoLead(l.codigo)}</td>
                    <td className="whitespace-nowrap">
                      <span className="block">{fmtDate(l.created_at, { day: "numeric", month: "short" })}</span>
                      <span className="block text-[length:var(--text-xs)] text-muted">{fmtDate(l.created_at, { hour: "2-digit", minute: "2-digit" })} · {timeAgo(l.created_at)}</span>
                    </td>
                    <td className="max-w-[240px]">
                      <span className="block truncate font-bold">{l.nombre}</span>
                      <span className="block truncate text-[length:var(--text-xs)] text-muted">{l.celular || l.correo || "—"}</span>
                    </td>
                    <td><Tag tone={l.tipo === "test_drive" ? "accent" : "plain"}>{tipoLabel(l.tipo)}</Tag></td>
                    <td className="whitespace-nowrap">{modeloLabel(l.modelo)}{l.version && <span className="text-muted"> · {versionLabel(l.modelo, l.version)}</span>}</td>
                    <td className="whitespace-nowrap">{l.ciudad || "—"}</td>
                    <td className="max-w-[160px] truncate text-ink-2">{l.fuente}</td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <label className="relative flex items-center gap-2">
                        {a ? <Avatar name={a.nombre} color={a.color} size={24} /> : <span className="grid size-6 place-items-center rounded-full border border-dashed border-[var(--color-field-edge)] text-muted"><Icon name="plus" size={12} /></span>}
                        <span className="max-w-[110px] truncate text-[length:var(--text-xs)] text-ink-2">{a?.nombre.split(" ")[0] ?? "Asignar"}</span>
                        <select className="absolute inset-0 cursor-pointer opacity-0" value={l.asignado_a || ""} onChange={(e) => patchLead(l.id, { asignado_a: e.target.value || null })} aria-label={`Asesor de ${l.nombre}`}>
                          <option value="">Sin asignar</option>
                          {equipo.filter((p) => p.activo || p.id === l.asignado_a).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                        </select>
                      </label>
                    </td>
                    <td><EstadoPill estado={l.estado} size="sm" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length > limit && (
            <div className="flex justify-center border-t border-[var(--line-soft)] p-4">
              <button className="crm-btn-sm" onClick={() => setLimit(limit + PAGE)}>Mostrar {Math.min(PAGE, filtered.length - limit)} más</button>
            </div>
          )}
        </div>
      ) : (
        <Board leads={filtered} />
      )}
      <NewLead open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}

function Board({ leads }: { leads: Lead[] }) {
  const { equipo, openLead, patchLead } = useCrm();
  const [over, setOver] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const board = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!board.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(board.current.querySelectorAll(".crm-col"), { y: 20, opacity: 0, duration: 0.7, stagger: 0.06, ease: "expo.out", clearProps: "all" });
  }, []);
  async function drop(estado: string) {
    setOver(null);
    if (!drag) return;
    const l = leads.find((x) => x.id === drag);
    setDrag(null);
    if (!l || l.estado === estado) return;
    await patchLead(l.id, { estado: estado as Estado });
    if (estado === "perdido") openLead(l.id);
  }
  return (
    <div ref={board} className="crm-board crm-scroll">
      {ESTADOS.map((e) => {
        const col = leads.filter((l) => l.estado === e.id);
        return (
          <section
            key={e.id}
            className={`crm-col ${over === e.id ? "is-over" : ""}`}
            style={{ ["--pc" as string]: e.color }}
            onDragOver={(ev) => { ev.preventDefault(); setOver(e.id); }}
            onDragLeave={() => setOver((o) => (o === e.id ? null : o))}
            onDrop={() => drop(e.id)}
            aria-label={e.label}
          >
            <header className="crm-col-head">
              <span className="flex items-center gap-2 text-[length:var(--text-sm)] font-bold"><span className="size-2 rounded-full" style={{ background: e.color, boxShadow: `0 0 10px ${e.color}` }} />{e.label}</span>
              <span className="crm-code">{col.length}</span>
            </header>
            <div className="crm-col-body crm-scroll">
              {col.slice(0, 80).map((l) => {
                const a = equipo.find((p) => p.id === l.asignado_a);
                return (
                  <article
                    key={l.id}
                    draggable
                    onDragStart={() => setDrag(l.id)}
                    onDragEnd={() => setDrag(null)}
                    onClick={() => openLead(l.id)}
                    className={`crm-lcard ${drag === l.id ? "is-dragging" : ""}`}
                    tabIndex={0}
                    onKeyDown={(ev) => ev.key === "Enter" && openLead(l.id)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate font-bold">{l.nombre}</p>
                      <span className="crm-code shrink-0">{codigoLead(l.codigo)}</span>
                    </div>
                    <p className="mt-1 truncate text-[length:var(--text-xs)] text-muted">{tipoLabel(l.tipo)} · {modeloLabel(l.modelo)}{l.ciudad ? ` · ${l.ciudad}` : ""}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="truncate text-[length:var(--text-xs)] text-dim">{l.fuente} · {timeAgo(l.created_at)}</span>
                      {a ? <Avatar name={a.nombre} color={a.color} size={22} /> : <Tag tone="warn">Sin asignar</Tag>}
                    </div>
                  </article>
                );
              })}
              {col.length === 0 && <p className="px-2 py-6 text-center text-[length:var(--text-xs)] text-dim">Arrastra leads aquí</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
