"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, crmBase, supa } from "@/lib/crm/client";
import { codigoLead, modeloLabel, tipoLabel, type Lead } from "@/lib/crm/constants";
import { gsap } from "@/lib/gsap";
import { useCrm, type Toast } from "./CrmApp";
import { LeadDrawer } from "./LeadDrawer";
import { Avatar, EstadoPill, Icon, Modal, Spinner } from "./ui";

// Marco del CRM: barra lateral, barra superior, navegación móvil, avisos y buscador global (Ctrl/⌘ K).

export function useCrmPath() {
  const p = usePathname() || "/";
  return p.replace(/^\/crm(?=\/|$)/, "") || "/";
}

export function useHref() {
  const [base, setBase] = useState("/crm");
  useEffect(() => setBase(crmBase()), []);
  return (p: string) => `${base}${p === "/" && base ? "" : p}` || "/";
}

const NAV = [
  { href: "/", label: "Panel", icon: "panel" },
  { href: "/leads", label: "Leads", icon: "leads" },
  { href: "/correo", label: "Correo", icon: "mail" },
  { href: "/equipo", label: "Equipo", icon: "team", admin: true },
  { href: "/ajustes", label: "Ajustes", icon: "settings" },
];

export function Shell({ children, toasts, dismiss }: { children: ReactNode; toasts: Toast[]; dismiss: (id: number) => void }) {
  const { perfil, leads, unseen, signOut, leadOpen, openLead } = useCrm();
  const path = useCrmPath();
  const href = useHref();
  const [palette, setPalette] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const nuevos = leads.filter((l) => l.estado === "nuevo").length;
  const mailUnseen = Object.values(unseen).reduce((a, b) => a + b, 0);
  const nav = NAV.filter((n) => !n.admin || perfil.rol === "admin");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    if (/type=recovery/.test(window.location.hash) || sessionStorage.getItem("lk-recovery")) setRecovery(true);
    const { data } = supa().auth.onAuthStateChange((ev) => ev === "PASSWORD_RECOVERY" && setRecovery(true));
    return () => {
      window.removeEventListener("keydown", onKey);
      data.subscription.unsubscribe();
    };
  }, []);

  // Transición suave entre secciones.
  useEffect(() => {
    if (!main.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(main.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out", clearProps: "transform" });
  }, [path]);

  const badge = (h: string) => (h === "/leads" ? nuevos : h === "/correo" ? mailUnseen : 0);

  return (
    <div className="crm-root">
      <aside className="crm-side">
        <Link href={href("/")} className="flex items-center gap-3 px-3 pb-8 pt-1">
          <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={120} height={18} className="h-[17px] w-auto" />
          <span className="crm-side-tag">CRM</span>
        </Link>
        <nav className="flex flex-col gap-1" aria-label="Secciones">
          {nav.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            const b = badge(n.href);
            return (
              <Link key={n.href} href={href(n.href)} className={`crm-nav ${active ? "is-active" : ""}`} aria-current={active ? "page" : undefined}>
                <Icon name={n.icon} />
                <span>{n.label}</span>
                {b > 0 && <span className="crm-nav-badge">{b > 99 ? "99+" : b}</span>}
              </Link>
            );
          })}
        </nav>
        <button className="crm-search-btn mt-6" onClick={() => setPalette(true)}>
          <Icon name="search" size={16} />
          <span>Buscar</span>
          <kbd>⌘K</kbd>
        </button>
        <div className="mt-auto flex items-center gap-3 rounded-[var(--radius-card)] p-2.5">
          <Avatar name={perfil.nombre} color={perfil.color} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[length:var(--text-sm)] font-bold">{perfil.nombre}</p>
            <p className="truncate text-[length:var(--text-xs)] text-muted">{perfil.rol === "admin" ? "Administrador" : "Asesor"}</p>
          </div>
          <button className="crm-icon-btn" onClick={signOut} aria-label="Salir" title="Salir">
            <Icon name="logout" size={17} />
          </button>
        </div>
      </aside>

      <div className="crm-main">
        <header className="crm-mobilebar">
          <Link href={href("/")} className="flex items-center gap-2.5">
            <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={104} height={16} className="h-[15px] w-auto" />
            <span className="crm-side-tag">CRM</span>
          </Link>
          <div className="flex items-center gap-1">
            <button className="crm-icon-btn" onClick={() => setPalette(true)} aria-label="Buscar">
              <Icon name="search" />
            </button>
            <Avatar name={perfil.nombre} color={perfil.color} size={30} />
          </div>
        </header>
        <div ref={main} className="crm-content">
          {children}
        </div>
      </div>

      <nav className="crm-tabbar" aria-label="Secciones">
        {nav.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          const b = badge(n.href);
          return (
            <Link key={n.href} href={href(n.href)} className={`crm-tab ${active ? "is-active" : ""}`}>
              <span className="relative">
                <Icon name={n.icon} size={20} />
                {b > 0 && <span className="crm-tab-dot" />}
              </span>
              <span>{n.label}</span>
            </Link>
          );
        })}
      </nav>

      <Toasts toasts={toasts} dismiss={dismiss} />
      <LeadDrawer id={leadOpen} onClose={() => openLead(null)} />
      {palette && <Palette onClose={() => setPalette(false)} />}
      <RecoveryModal open={recovery} onClose={() => { setRecovery(false); sessionStorage.removeItem("lk-recovery"); history.replaceState(null, "", window.location.pathname); }} />
    </div>
  );
}

function Toasts({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const seen = useRef(new Set<number>());
  useEffect(() => {
    wrap.current?.querySelectorAll<HTMLElement>("[data-toast]").forEach((el) => {
      const id = Number(el.dataset.toast);
      if (seen.current.has(id)) return;
      seen.current.add(id);
      gsap.fromTo(el, { x: 40, opacity: 0, scale: 0.96 }, { x: 0, opacity: 1, scale: 1, duration: 0.7, ease: "expo.out" });
    });
  }, [toasts]);
  return (
    <div ref={wrap} className="crm-toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} data-toast={t.id} className={`crm-toast crm-toast-${t.tone || "ok"}`}>
          <span className="crm-toast-icon">
            <Icon name={t.tone === "lead" ? "bolt" : t.tone === "mail" ? "mail" : t.tone === "error" ? "spam" : "check"} size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{t.title}</p>
            {t.body && <p className="truncate text-[length:var(--text-sm)] text-ink-2">{t.body}</p>}
          </div>
          {t.action && (
            <button className="crm-toast-action" onClick={() => { t.action!.run(); dismiss(t.id); }}>
              {t.action.label}
            </button>
          )}
          <button className="crm-icon-btn -mr-1" onClick={() => dismiss(t.id)} aria-label="Cerrar aviso">
            <Icon name="x" size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

function Palette({ onClose }: { onClose: () => void }) {
  const { leads, openLead, equipo } = useCrm();
  const router = useRouter();
  const href = useHref();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) gsap.fromTo(box.current, { y: -12, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "expo.out" });
  }, []);
  type Item = { k: string; label: string; run: () => void; lead?: Lead };
  const results = useMemo((): Item[] => {
    const s = q.trim().toLowerCase();
    const pages = [
      { k: "p/", label: "Ir al panel", run: () => router.push(href("/")) },
      { k: "p/leads", label: "Ver todos los leads", run: () => router.push(href("/leads")) },
      { k: "p/correo", label: "Abrir correo", run: () => router.push(href("/correo")) },
      { k: "p/redactar", label: "Redactar correo", run: () => router.push(href("/correo?redactar=1")) },
      { k: "p/ajustes", label: "Ajustes", run: () => router.push(href("/ajustes")) },
    ].filter((p) => !s || p.label.toLowerCase().includes(s));
    const ls = leads
      .filter((l) => !s || [l.nombre, l.celular, l.correo, l.ciudad, codigoLead(l.codigo), l.fuente].some((v) => v && String(v).toLowerCase().includes(s)))
      .slice(0, 8)
      .map((l) => ({ k: l.id, label: l.nombre, lead: l, run: () => openLead(l.id) }));
    return [...ls, ...pages];
  }, [q, leads, openLead, router, href]);
  const pick = (n: number) => {
    results[n]?.run();
    onClose();
  };
  return (
    <div className="crm-modal-scrim items-start pt-[12svh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className="crm-modal w-full max-w-[620px]" role="dialog" aria-label="Buscar">
        <div className="flex items-center gap-3 border-b border-[var(--color-rule)] px-5">
          <Icon name="search" className="text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setI(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(x + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(x - 1, 0)); }
              if (e.key === "Enter") pick(i);
            }}
            placeholder="Buscar clientes, celulares, códigos o acciones…"
            className="h-14 flex-1 bg-transparent text-[length:var(--text-md)] outline-none placeholder:text-dim"
          />
          <kbd className="crm-kbd">Esc</kbd>
        </div>
        <ul className="max-h-[56svh] overflow-y-auto p-2" role="listbox">
          {results.length === 0 && <li className="px-4 py-8 text-center text-muted">Sin resultados</li>}
          {results.map((r, n) => {
            const l = r.lead ?? null;
            const a = l?.asignado_a ? equipo.find((p) => p.id === l.asignado_a) : null;
            return (
              <li key={r.k} role="option" aria-selected={n === i}>
                <button className={`crm-pal-item ${n === i ? "is-active" : ""}`} onMouseEnter={() => setI(n)} onClick={() => pick(n)}>
                  {l ? (
                    <>
                      <span className="crm-code">{codigoLead(l.codigo)}</span>
                      <span className="min-w-0 flex-1 truncate text-left">
                        <span className="font-bold">{l.nombre}</span>
                        <span className="text-muted"> · {tipoLabel(l.tipo)} · {modeloLabel(l.modelo)}{l.ciudad ? ` · ${l.ciudad}` : ""}</span>
                      </span>
                      {a && <Avatar name={a.nombre} color={a.color} size={22} />}
                      <EstadoPill estado={l.estado} size="sm" />
                    </>
                  ) : (
                    <>
                      <Icon name="right" size={16} className="text-muted" />
                      <span className="flex-1 text-left">{r.label}</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function RecoveryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useCrm();
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save() {
    setErr("");
    if (p1.length < 8) return setErr("Mínimo 8 caracteres");
    if (p1 !== p2) return setErr("Las contraseñas no coinciden");
    setBusy(true);
    try {
      await api("password", { method: "POST", body: JSON.stringify({ password: p1 }) });
    } catch (e) {
      setBusy(false);
      return setErr(e instanceof Error ? e.message : "No se pudo guardar");
    }
    setBusy(false);
    toast({ tone: "ok", title: "Contraseña actualizada" });
    onClose();
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Crea tu nueva contraseña"
      width={460}
      footer={
        <button className="btn btn-primary" onClick={save} disabled={busy}>
          {busy ? <Spinner /> : "Guardar contraseña"}
        </button>
      }
    >
      <div className="flex flex-col gap-4">
        <input className="crm-input" type="password" placeholder="Nueva contraseña" value={p1} onChange={(e) => setP1(e.target.value)} autoComplete="new-password" />
        <input className="crm-input" type="password" placeholder="Repite la contraseña" value={p2} onChange={(e) => setP2(e.target.value)} autoComplete="new-password" />
        {err && <p className="text-[length:var(--text-sm)] text-[var(--color-error)]">{err}</p>}
      </div>
    </Modal>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="crm-pagehead">
      <div className="min-w-0">
        {eyebrow && <p className="crm-eyebrow">{eyebrow}</p>}
        <h1 className="crm-title">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
