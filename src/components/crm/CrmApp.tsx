"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { api, supa } from "@/lib/crm/client";
import { codigoLead, modeloLabel, tipoLabel, type Lead, type Perfil } from "@/lib/crm/constants";
import { Login } from "./Login";
import { Shell } from "./Shell";

// Estado global del CRM: sesión, equipo, leads en tiempo real, avisos y correo.

export type Toast = { id: number; title: string; body?: string; tone?: "lead" | "mail" | "ok" | "error"; action?: { label: string; run: () => void } };
export type ComposeRequest = { to?: string; subject?: string; body?: string; leadId?: string } | null;
type Buzon = { direccion: string; nombre: string };
type Prefs = { sound: boolean; desktop: boolean };

type Ctx = {
  session: Session;
  perfil: Perfil;
  buzones: Buzon[];
  equipo: Perfil[];
  leads: Lead[];
  leadsReady: boolean;
  reloadLeads: () => Promise<void>;
  patchLead: (id: string, patch: Partial<Lead>) => Promise<boolean>;
  openLead: (id: string | null) => void;
  leadOpen: string | null;
  toast: (t: Omit<Toast, "id">) => void;
  prefs: Prefs;
  setPrefs: (p: Prefs) => void;
  unseen: Record<string, number>;
  refreshUnseen: () => void;
  compose: ComposeRequest;
  setCompose: (c: ComposeRequest) => void;
  reloadMe: () => Promise<void>;
  signOut: () => Promise<void>;
};

const C = createContext<Ctx | null>(null);
export const useCrm = () => {
  const c = useContext(C);
  if (!c) throw new Error("useCrm fuera del CRM");
  return c;
};

// Campanilla suave sintetizada (sin archivos de audio).
function chime() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const now = ctx.currentTime;
    [880, 1318.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0, now + i * 0.12);
      g.gain.linearRampToValueAtTime(0.16, now + i * 0.12 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.12);
      o.stop(now + i * 0.12 + 1);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    /* sin audio */
  }
}

const readPrefs = (): Prefs => {
  try {
    return { sound: true, desktop: true, ...JSON.parse(localStorage.getItem("lk-crm-prefs") || "{}") };
  } catch {
    return { sound: true, desktop: true };
  }
};

export function CrmApp({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const sb = supa();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <Splash />;
  if (!session) return <Login />;
  return <Authed session={session}>{children}</Authed>;
}

function Splash({ label = "" }: { label?: string }) {
  return (
    <div className="crm-splash">
      <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={136} height={20} className="crm-splash-logo" />
      {label && <p className="mt-6 text-[length:var(--text-sm)] text-muted">{label}</p>}
    </div>
  );
}

function Authed({ session, children }: { session: Session; children: ReactNode }) {
  const [me, setMe] = useState<{ perfil: Perfil; buzones: Buzon[] } | null>(null);
  const [denied, setDenied] = useState("");
  const [equipo, setEquipo] = useState<Perfil[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsReady, setLeadsReady] = useState(false);
  const [leadOpen, setLeadOpen] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [prefs, setPrefsState] = useState<Prefs>({ sound: true, desktop: true });
  const [unseen, setUnseen] = useState<Record<string, number>>({});
  const [compose, setCompose] = useState<ComposeRequest>(null);
  const prefsRef = useRef(prefs);
  const meRef = useRef<Perfil | null>(null);
  const uidNext = useRef<Record<string, number>>({});

  useEffect(() => {
    const p = readPrefs();
    setPrefsState(p);
    prefsRef.current = p;
  }, []);
  const setPrefs = (p: Prefs) => {
    setPrefsState(p);
    prefsRef.current = p;
    try {
      localStorage.setItem("lk-crm-prefs", JSON.stringify(p));
    } catch {
      /* ignorar */
    }
    if (p.desktop && "Notification" in window && Notification.permission === "default") Notification.requestPermission();
  };

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), t.tone === "lead" ? 12000 : 5000);
  }, []);

  const reloadMe = useCallback(async () => {
    try {
      const r = await api<{ perfil: Perfil; buzones: Buzon[] }>("me");
      setMe(r);
      meRef.current = r.perfil;
    } catch (e) {
      setDenied((e as Error).message || "Sin acceso");
    }
  }, []);

  const reloadLeads = useCallback(async () => {
    const { data, error } = await supa().from("leads").select("*").order("created_at", { ascending: false }).limit(5000);
    if (!error && data) setLeads(data as Lead[]);
    setLeadsReady(true);
  }, []);

  const loadEquipo = useCallback(async () => {
    const { data } = await supa().from("perfiles").select("*").order("nombre");
    if (data) setEquipo(data as Perfil[]);
  }, []);

  useEffect(() => {
    reloadMe();
    reloadLeads();
    loadEquipo();
  }, [reloadMe, reloadLeads, loadEquipo]);

  // Tiempo real: leads nuevos y cambios del equipo.
  useEffect(() => {
    const sb = supa();
    sb.realtime.setAuth(session.access_token);
    const ch = sb
      .channel("crm-leads")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, (p) => {
        if (p.eventType === "INSERT") {
          const l = p.new as Lead;
          setLeads((x) => (x.some((y) => y.id === l.id) ? x : [l, ...x]));
          if (l.creado_por && l.creado_por === meRef.current?.id) return;
          const title = `Nuevo lead · ${tipoLabel(l.tipo)}`;
          const body = `${l.nombre}${l.modelo ? " · " + modeloLabel(l.modelo) : ""}${l.ciudad ? " · " + l.ciudad : ""}`;
          toast({ tone: "lead", title, body, action: { label: "Abrir", run: () => setLeadOpen(l.id) } });
          if (prefsRef.current.sound) chime();
          if (prefsRef.current.desktop && "Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
            const n = new Notification(`${title} ${codigoLead(l.codigo)}`, { body, icon: "/icon.png", tag: l.id });
            n.onclick = () => {
              window.focus();
              setLeadOpen(l.id);
            };
          }
        } else if (p.eventType === "UPDATE") {
          const l = p.new as Lead;
          setLeads((x) => x.map((y) => (y.id === l.id ? { ...y, ...l } : y)));
        } else if (p.eventType === "DELETE") {
          const id = (p.old as { id: string }).id;
          setLeads((x) => x.filter((y) => y.id !== id));
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "perfiles" }, () => loadEquipo())
      .subscribe();
    // Si la pestaña estuvo dormida, al volver se recarga para no perder nada.
    const onVis = () => document.visibilityState === "visible" && reloadLeads();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      sb.removeChannel(ch);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [session.access_token, toast, reloadLeads, loadEquipo]);

  // Correo: contador de no leídos y aviso de mensajes nuevos.
  const refreshUnseen = useCallback(async () => {
    try {
      const r = await api<Record<string, { unseen: number; uidNext: number }>>("mail/status");
      const counts: Record<string, number> = {};
      for (const [box, s] of Object.entries(r)) {
        counts[box] = s.unseen;
        const prev = uidNext.current[box];
        if (prev && s.uidNext > prev && s.unseen > 0) {
          toast({ tone: "mail", title: "Correo nuevo", body: box, action: { label: "Ver", run: () => (window.location.href = `${window.location.hostname.startsWith("crm.") ? "" : "/crm"}/correo?box=${encodeURIComponent(box)}`) } });
          if (prefsRef.current.sound) chime();
        }
        uidNext.current[box] = s.uidNext;
      }
      setUnseen(counts);
    } catch {
      /* el correo puede no estar disponible; el resto del CRM sigue */
    }
  }, [toast]);
  useEffect(() => {
    if (!me?.buzones.length) return;
    refreshUnseen();
    const t = setInterval(refreshUnseen, 30000);
    return () => clearInterval(t);
  }, [me?.buzones.length, refreshUnseen]);

  // Título de la pestaña con leads nuevos sin atender.
  const nuevos = useMemo(() => leads.filter((l) => l.estado === "nuevo").length, [leads]);
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = nuevos ? `(${nuevos}) ${base}` : base;
  });

  const patchLead = useCallback(
    async (id: string, patch: Partial<Lead>) => {
      let before: Lead | undefined;
      setLeads((x) => x.map((y) => (y.id === id ? ((before = y), { ...y, ...patch }) : y)));
      const { error } = await supa().from("leads").update(patch).eq("id", id);
      if (error) {
        if (before) setLeads((x) => x.map((y) => (y.id === id ? before! : y)));
        toast({ tone: "error", title: "No se pudo guardar", body: error.message });
        return false;
      }
      return true;
    },
    [toast],
  );

  const signOut = useCallback(async () => {
    await supa().auth.signOut();
  }, []);

  if (denied)
    return (
      <div className="crm-splash">
        <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={136} height={20} />
        <p className="mt-8 max-w-[40ch] text-center text-ink-2">{denied}. Pide acceso al administrador del CRM.</p>
        <button className="btn btn-ghost mt-6" onClick={signOut}>
          Salir
        </button>
      </div>
    );
  if (!me) return <Splash label="Preparando tu CRM…" />;

  const value: Ctx = {
    session,
    perfil: me.perfil,
    buzones: me.buzones,
    equipo,
    leads,
    leadsReady,
    reloadLeads,
    patchLead,
    openLead: setLeadOpen,
    leadOpen,
    toast,
    prefs,
    setPrefs,
    unseen,
    refreshUnseen,
    compose,
    setCompose,
    reloadMe,
    signOut,
  };
  return (
    <C.Provider value={value}>
      <Shell toasts={toasts} dismiss={(id) => setToasts((x) => x.filter((t) => t.id !== id))}>
        {children}
      </Shell>
    </C.Provider>
  );
}
