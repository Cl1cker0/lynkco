"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ESTADOS, codigoLead, modeloLabel, tipoLabel, type Lead } from "@/lib/crm/constants";
import { timeAgo } from "@/lib/crm/client";
import { gsap, useGSAP } from "@/lib/gsap";
import { useCrm } from "./CrmApp";
import { NewLead } from "./NewLead";
import { PageHead, useHref } from "./Shell";
import { Avatar, CountUp, Empty, EstadoPill, Icon, Tag } from "./ui";

// Panel: cifras del período, leads por día, embudo, fuentes, modelos, ciudades y equipo.

const RANGES = [
  { id: 7, label: "7 días" },
  { id: 30, label: "30 días" },
  { id: 90, label: "90 días" },
  { id: 0, label: "Todo" },
];
const DAY = 86400000;
const lpDay = (d: Date | string) => new Date(new Date(d).toLocaleString("en-US", { timeZone: "America/La_Paz" })).toDateString();

function greeting() {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: "America/La_Paz", hour: "numeric", hour12: false }));
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export function Dashboard() {
  const { leads, leadsReady, perfil, equipo, openLead } = useCrm();
  const href = useHref();
  const [range, setRange] = useState(30);
  const [newOpen, setNewOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const now = Date.now();
  const inRange = useMemo(() => (range ? leads.filter((l) => now - new Date(l.created_at).getTime() < range * DAY) : leads), [leads, range, now]);
  const prev = useMemo(
    () => (range ? leads.filter((l) => { const t = now - new Date(l.created_at).getTime(); return t >= range * DAY && t < range * 2 * DAY; }) : []),
    [leads, range, now],
  );

  const sinAtender = leads.filter((l) => l.estado === "nuevo").length;
  const sinAsignar = leads.filter((l) => !l.asignado_a && l.estado !== "perdido" && l.estado !== "vendido").length;
  const agendados = inRange.filter((l) => l.estado === "agendado").length;
  const vendidos = inRange.filter((l) => l.estado === "vendido").length;
  const conv = inRange.length ? (vendidos / inRange.length) * 100 : 0;
  const delta = range && prev.length ? ((inRange.length - prev.length) / prev.length) * 100 : null;

  // Tiempo medio hasta el primer contacto (en horas).
  const firstContact = useMemo(() => {
    const xs = inRange.filter((l) => l.ultimo_contacto).map((l) => (new Date(l.ultimo_contacto!).getTime() - new Date(l.created_at).getTime()) / 3600000).filter((h) => h >= 0);
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  }, [inRange]);

  const days = range || 30;
  const series = useMemo(() => {
    const out: { label: string; key: string; td: number; co: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now - i * DAY);
      out.push({ key: lpDay(d), label: d.toLocaleDateString("es-BO", { day: "numeric", month: "short", timeZone: "America/La_Paz" }), td: 0, co: 0 });
    }
    const idx = new Map(out.map((o, i) => [o.key, i]));
    for (const l of leads) {
      const i = idx.get(lpDay(l.created_at));
      if (i === undefined) continue;
      if (l.tipo === "test_drive") out[i].td++;
      else out[i].co++;
    }
    return out;
  }, [leads, days, now]);

  const groupBy = (f: (l: Lead) => string | null | undefined) => {
    const m = new Map<string, number>();
    for (const l of inRange) {
      const k = f(l) || "Sin dato";
      m.set(k, (m.get(k) || 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const fuentes = groupBy((l) => l.fuente).slice(0, 7);
  const ciudades = groupBy((l) => l.ciudad).slice(0, 6);
  const modelos = groupBy((l) => (l.modelo ? modeloLabel(l.modelo) : null));
  const embudo = ESTADOS.map((e) => ({ ...e, n: inRange.filter((l) => l.estado === e.id).length }));
  const recientes = leads.slice(0, 7);
  const asesores = equipo
    .filter((p) => p.activo)
    .map((p) => {
      const mine = inRange.filter((l) => l.asignado_a === p.id);
      return { p, total: mine.length, abiertos: mine.filter((l) => !["vendido", "perdido"].includes(l.estado)).length, vendidos: mine.filter((l) => l.estado === "vendido").length };
    })
    .filter((a) => a.total > 0 || a.p.rol === "asesor")
    .sort((a, b) => b.total - a.total);

  useGSAP(
    () => {
      if (!leadsReady) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".db-in", { y: 18, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 });
        gsap.from(".db-bar", { scaleY: 0, transformOrigin: "bottom", duration: 0.9, ease: "expo.out", stagger: 0.012, delay: 0.15 });
        gsap.from(".crm-bar > span", { scaleX: 0, duration: 1.1, ease: "expo.out", stagger: 0.04, delay: 0.2 });
      });
    },
    { scope: root, dependencies: [leadsReady, range] },
  );

  const max = Math.max(1, ...series.map((s) => s.td + s.co));
  const first = perfil.nombre.split(" ")[0];

  return (
    <div ref={root}>
      <PageHead eyebrow={new Date().toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long", timeZone: "America/La_Paz" })} title={`${greeting()}, ${first}`}>
        <span className="crm-live mr-2 hidden sm:inline-flex">En vivo</span>
        <div className="crm-seg" role="group" aria-label="Período">
          {RANGES.map((r) => (
            <button key={r.id} aria-pressed={range === r.id} onClick={() => setRange(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <button className="crm-btn-sm primary" onClick={() => setNewOpen(true)}>
          <Icon name="plus" size={16} /> Nuevo lead
        </button>
      </PageHead>

      {!leadsReady ? (
        <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="crm-skel h-36" />)}</div>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            <Link href={href("/leads?estado=nuevo")} className="db-in crm-card crm-kpi group" style={{ ["--kc" as string]: "oklch(88.5% 0.178 169)" }}>
              <p className="crm-label flex items-center gap-2">Sin atender {sinAtender > 0 && <span className="size-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]" />}</p>
              <p className="crm-kpi-num mt-4"><CountUp value={sinAtender} /></p>
              <p className="mt-3 text-[length:var(--text-xs)] text-muted">{sinAsignar} sin asesor asignado</p>
            </Link>
            <div className="db-in crm-card crm-kpi" style={{ ["--kc" as string]: "oklch(80% 0.12 235)" }}>
              <p className="crm-label">Leads {range ? `· ${range} días` : "· total"}</p>
              <p className="crm-kpi-num mt-4"><CountUp value={inRange.length} /></p>
              <p className="mt-3 text-[length:var(--text-xs)] text-muted">
                {delta === null ? `${inRange.filter((l) => l.tipo === "test_drive").length} test drives · ${inRange.filter((l) => l.tipo === "cotizacion").length} cotizaciones` : (
                  <span className={delta >= 0 ? "text-[var(--color-accent)]" : "text-[var(--color-error)]"}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(0)}% vs. período anterior</span>
                )}
              </p>
            </div>
            <div className="db-in crm-card crm-kpi" style={{ ["--kc" as string]: "oklch(84% 0.13 85)" }}>
              <p className="crm-label">Citas agendadas</p>
              <p className="crm-kpi-num mt-4"><CountUp value={agendados} /></p>
              <p className="mt-3 text-[length:var(--text-xs)] text-muted">{firstContact === null ? "Primer contacto: sin datos aún" : `Primer contacto en ${firstContact < 1 ? Math.round(firstContact * 60) + " min" : firstContact.toFixed(1) + " h"} promedio`}</p>
            </div>
            <div className="db-in crm-card crm-kpi" style={{ ["--kc" as string]: "oklch(78% 0.17 145)" }}>
              <p className="crm-label">Ventas</p>
              <p className="crm-kpi-num mt-4"><CountUp value={vendidos} /></p>
              <p className="mt-3 text-[length:var(--text-xs)] text-muted"><CountUp value={conv} decimals={1} suffix="%" /> de conversión</p>
            </div>
          </section>

          <section className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
            <div className="db-in crm-card p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[length:var(--text-md)]">Leads por día</h2>
                <div className="flex items-center gap-4 text-[length:var(--text-xs)] text-muted">
                  <span className="flex items-center gap-2"><span className="size-2.5 rounded-sm bg-[var(--color-accent)]" />Test drive</span>
                  <span className="flex items-center gap-2"><span className="size-2.5 rounded-sm bg-[oklch(80%_0.12_235)]" />Cotización / consulta</span>
                </div>
              </div>
              <div className="relative mt-6 flex h-52 items-end gap-[3px]" role="img" aria-label={`Leads por día en los últimos ${days} días`}>
                {[0.25, 0.5, 0.75, 1].map((g) => (
                  <span key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--line-soft)]" style={{ bottom: `${g * 100}%` }} />
                ))}
                {series.map((s) => (
                  <div key={s.key} className="group relative flex h-full flex-1 flex-col justify-end">
                    <div className="db-bar flex flex-col justify-end overflow-hidden rounded-t-[4px]" style={{ height: `${((s.td + s.co) / max) * 100}%`, minHeight: s.td + s.co ? 3 : 0 }}>
                      <span className="block bg-[oklch(80%_0.12_235)]" style={{ flex: s.co }} />
                      <span className="block bg-[var(--color-accent)]" style={{ flex: s.td }} />
                    </div>
                    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[var(--color-ink)] px-2.5 py-1.5 text-[11.5px] text-[var(--color-paper)] opacity-0 transition-opacity group-hover:opacity-100">
                      {s.label}: {s.td + s.co} ({s.td} TD)
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex justify-between text-[11.5px] text-dim">
                <span>{series[0]?.label}</span>
                <span>{series[Math.floor(series.length / 2)]?.label}</span>
                <span>Hoy</span>
              </div>
            </div>

            <div className="db-in crm-card p-5 md:p-6">
              <h2 className="text-[length:var(--text-md)]">Embudo</h2>
              <div className="mt-5 flex flex-col gap-4">
                {embudo.map((e) => (
                  <Link key={e.id} href={href(`/leads?estado=${e.id}`)} className="group flex flex-col gap-2">
                    <div className="flex items-baseline justify-between text-[length:var(--text-sm)]">
                      <span className="flex items-center gap-2 text-ink-2 group-hover:text-ink"><span className="size-2 rounded-full" style={{ background: e.color }} />{e.label}</span>
                      <span className="tabular-nums">{e.n}<span className="ml-2 text-[length:var(--text-xs)] text-muted">{inRange.length ? Math.round((e.n / inRange.length) * 100) : 0}%</span></span>
                    </div>
                    <div className="crm-bar"><span style={{ width: `${inRange.length ? (e.n / inRange.length) * 100 : 0}%`, ["--bc" as string]: e.color }} /></div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-3">
            <Breakdown title="Fuentes de marketing" rows={fuentes} total={inRange.length} />
            <div className="db-in crm-card p-5 md:p-6">
              <h2 className="text-[length:var(--text-md)]">Modelos</h2>
              <div className="mt-4 flex flex-col gap-3">
                {[{ id: "Z20", img: "/media/home/z20-card.webp", note: "100 % eléctrico" }, { id: "08", img: "/media/home/08-card.webp", note: "Híbrido enchufable" }].map((m) => {
                  const n = modelos.find(([k]) => k === m.id)?.[1] || 0;
                  return (
                    <div key={m.id} className="relative overflow-hidden rounded-xl border border-[var(--line-soft)] bg-[oklch(16%_0.004_170)] p-4">
                      <img src={m.img} alt="" className="pointer-events-none absolute -right-6 bottom-0 h-[70%] w-auto opacity-80" />
                      <p className="text-[length:var(--text-xs)] text-muted">{m.note}</p>
                      <p className="mt-1 text-[length:var(--text-lg)]">Lynk & Co {m.id}</p>
                      <p className="mt-3 text-[length:var(--text-2xl)] font-light tabular-nums"><CountUp value={n} /><span className="ml-2 text-[length:var(--text-sm)] text-muted">{inRange.length ? Math.round((n / inRange.length) * 100) : 0}%</span></p>
                    </div>
                  );
                })}
              </div>
            </div>
            <Breakdown title="Ciudades" rows={ciudades} total={inRange.length} color="oklch(80% 0.12 235)" />
          </section>

          <section className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
            <div className="db-in crm-card overflow-hidden">
              <div className="flex items-center justify-between px-5 pb-2 pt-5 md:px-6">
                <h2 className="text-[length:var(--text-md)]">Últimos leads</h2>
                <Link href={href("/leads")} className="flex items-center gap-1 text-[length:var(--text-sm)] text-muted hover:text-ink">Ver todos <Icon name="right" size={15} /></Link>
              </div>
              {recientes.length === 0 ? (
                <Empty icon="leads" title="Aún no hay leads">Cuando alguien pida un test drive o una cotización en lynkco.bo, aparecerá aquí al instante.</Empty>
              ) : (
                <ul>
                  {recientes.map((l) => {
                    const a = equipo.find((p) => p.id === l.asignado_a);
                    return (
                      <li key={l.id}>
                        <button onClick={() => openLead(l.id)} className="flex w-full items-center gap-4 border-t border-[var(--line-soft)] px-5 py-3.5 text-left transition-colors hover:bg-[var(--hover)] md:px-6">
                          <span className="crm-code hidden w-14 sm:block">{codigoLead(l.codigo)}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-bold">{l.nombre}</span>
                            <span className="block truncate text-[length:var(--text-xs)] text-muted">{tipoLabel(l.tipo)} · {modeloLabel(l.modelo)} · {l.ciudad || "—"} · {l.fuente}</span>
                          </span>
                          {a ? <Avatar name={a.nombre} color={a.color} size={26} /> : <Tag tone="warn">Sin asignar</Tag>}
                          <EstadoPill estado={l.estado} size="sm" />
                          <span className="hidden w-20 text-right text-[length:var(--text-xs)] text-muted md:block">{timeAgo(l.created_at)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <div className="db-in crm-card p-5 md:p-6">
              <h2 className="text-[length:var(--text-md)]">Equipo</h2>
              {asesores.length === 0 ? (
                <p className="mt-4 text-[length:var(--text-sm)] text-muted">Asigna leads a tus asesores para ver su desempeño aquí.</p>
              ) : (
                <ul className="mt-4 flex flex-col gap-4">
                  {asesores.map(({ p, total, abiertos, vendidos: v }) => (
                    <li key={p.id} className="flex items-center gap-3">
                      <Avatar name={p.nombre} color={p.color} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[length:var(--text-sm)] font-bold">{p.nombre}</p>
                        <p className="text-[length:var(--text-xs)] text-muted">{abiertos} abiertos · {v} vendidos</p>
                      </div>
                      <span className="text-[length:var(--text-lg)] font-light tabular-nums">{total}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
      <NewLead open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}

function Breakdown({ title, rows, total, color }: { title: string; rows: [string, number][]; total: number; color?: string }) {
  return (
    <div className="db-in crm-card p-5 md:p-6">
      <h2 className="text-[length:var(--text-md)]">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-[length:var(--text-sm)] text-muted">Sin datos en este período.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {rows.map(([k, n]) => (
            <li key={k} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-[length:var(--text-sm)]">
                <span className="truncate text-ink-2">{k}</span>
                <span className="tabular-nums">{n}<span className="ml-2 text-[length:var(--text-xs)] text-muted">{total ? Math.round((n / total) * 100) : 0}%</span></span>
              </div>
              <div className="crm-bar"><span style={{ width: `${total ? (n / total) * 100 : 0}%`, ["--bc" as string]: color }} /></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
