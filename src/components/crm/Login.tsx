"use client";
import { useRef, useState } from "react";
import { supa } from "@/lib/crm/client";
import { gsap, useGSAP } from "@/lib/gsap";
import { Icon, Spinner } from "./ui";

// Ingreso al CRM: película del Z20 de fondo, tarjeta de vidrio y entrada coreografiada.
export function Login() {
  const root = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"login" | "reset" | "sent">("login");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".lg-film", { scale: 1.12, opacity: 0, duration: 2.4, ease: "power2.out" })
          .from(".lg-logo", { y: 16, opacity: 0, duration: 1 }, 0.3)
          .from(".lg-line", { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.45)
          .from(".lg-sub", { y: 14, opacity: 0, duration: 1 }, 0.9)
          .from(".lg-card", { y: 40, opacity: 0, duration: 1.3 }, 0.6)
          .from(".lg-field", { y: 12, opacity: 0, duration: 0.8, stagger: 0.07 }, 0.95);
      });
    },
    { scope: root },
  );

  const shake = () => gsap.fromTo(".lg-card", { x: -10 }, { x: 0, duration: 0.6, ease: "elastic.out(1.2,0.3)" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Escribe tu correo");
    setBusy(true);
    if (mode === "reset") {
      const { error } = await supa().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: window.location.origin + window.location.pathname });
      setBusy(false);
      if (error) {
        setError("No se pudo enviar el correo. Intenta de nuevo en unos minutos.");
        return shake();
      }
      return setMode("sent");
    }
    const { error } = await supa().auth.signInWithPassword({ email: email.trim().toLowerCase(), password: pass });
    setBusy(false);
    if (error) {
      setError(/invalid/i.test(error.message) ? "Correo o contraseña incorrectos" : /banned/i.test(error.message) ? "Tu acceso está desactivado" : "No se pudo ingresar. Revisa tu conexión.");
      shake();
    }
  }

  return (
    <div ref={root} className="crm-login">
      <div className="lg-film" aria-hidden="true">
        <video autoPlay muted loop playsInline preload="auto" poster="/media/z20/hero-poster.webp">
          <source src="/media/z20/hero-720-v4.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="crm-login-scrim" aria-hidden="true" />

      <div className="relative z-[1] mx-auto grid min-h-svh w-full max-w-[1360px] grid-rows-[auto_1fr_auto] px-[var(--gutter)] py-8 md:py-10">
        <header className="lg-logo flex items-center gap-4">
          <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={136} height={20} className="h-5 w-auto" />
          <span className="h-4 w-px bg-[var(--color-line-on-dark)]" />
          <span className="text-[length:var(--text-xs)] uppercase tracking-[0.18em] text-ink-2">CRM Bolivia</span>
        </header>

        <div className="grid items-center gap-12 py-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="hidden lg:block">
            <h1 className="text-[length:var(--text-display)] font-light leading-[0.95] tracking-[-0.03em]">
              <span className="block overflow-hidden pb-[0.06em]"><span className="lg-line block">Cada cliente,</span></span>
              <span className="block overflow-hidden pb-[0.06em]"><span className="lg-line block">en su <span className="text-accent">mejor</span></span></span>
              <span className="block overflow-hidden pb-[0.06em]"><span className="lg-line block">momento.</span></span>
            </h1>
            <p className="lg-sub mt-8 max-w-[44ch] text-[length:var(--text-md)] leading-relaxed text-ink-2">
              Test drives, cotizaciones y correo del equipo en un solo lugar, al instante.
            </p>
          </div>

          <form onSubmit={submit} className="lg-card crm-glass mx-auto w-full max-w-[440px] p-7 md:p-9" noValidate>
            {mode === "sent" ? (
              <div className="flex flex-col gap-5">
                <span className="grid size-12 place-items-center rounded-full bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
                  <Icon name="mail" />
                </span>
                <h2 className="text-[length:var(--text-xl)] font-light">Revisa tu correo</h2>
                <p className="text-ink-2">Si <strong className="text-ink">{email}</strong> tiene acceso, te enviamos un enlace para crear una contraseña nueva.</p>
                <button type="button" className="btn btn-ghost self-start" onClick={() => setMode("login")}>
                  Volver
                </button>
              </div>
            ) : (
              <>
                <h2 className="lg-field text-[length:var(--text-xl)] font-light">{mode === "reset" ? "Recuperar acceso" : "Ingresar"}</h2>
                <p className="lg-field mt-2 text-[length:var(--text-sm)] text-muted">
                  {mode === "reset" ? "Te enviaremos un enlace a tu correo." : "Usa tu correo @lynkco.bo"}
                </p>
                <div className="mt-7 flex flex-col gap-4">
                  <label className="lg-field crm-float">
                    <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder=" " required />
                    <span>Correo</span>
                  </label>
                  {mode === "login" && (
                    <label className="lg-field crm-float">
                      <input type={show ? "text" : "password"} autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder=" " required />
                      <span>Contraseña</span>
                      <button type="button" className="crm-float-btn" onClick={() => setShow(!show)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
                        <Icon name={show ? "lock" : "eye"} size={17} />
                      </button>
                    </label>
                  )}
                </div>
                <p className="mt-3 min-h-[1.4em] text-[length:var(--text-sm)] text-[var(--color-error)]" role="alert">
                  {error}
                </p>
                <button className="lg-field btn btn-primary mt-2 w-full" disabled={busy}>
                  {busy ? <Spinner /> : mode === "reset" ? "Enviar enlace" : "Ingresar"}
                  {!busy && <Icon name="back" className="rotate-180" size={17} />}
                </button>
                <button type="button" className="lg-field mt-5 text-[length:var(--text-sm)] text-muted underline-offset-4 hover:text-ink hover:underline" onClick={() => { setError(""); setMode(mode === "reset" ? "login" : "reset"); }}>
                  {mode === "reset" ? "Volver a ingresar" : "¿Olvidaste tu contraseña?"}
                </button>
              </>
            )}
          </form>
        </div>

        <footer className="lg-sub flex flex-wrap items-center justify-between gap-4 text-[length:var(--text-xs)] text-muted">
          <span>Lynk & Co Bolivia · General Automotors</span>
          <span>Acceso exclusivo del equipo</span>
        </footer>
      </div>
    </div>
  );
}
