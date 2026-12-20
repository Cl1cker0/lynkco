"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

// Pop-up promocional editable: aparece una vez por sesión, con cierre visible.
export function PromoPopup() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const { popup } = site;

  useEffect(() => {
    if (!popup.enabled) return;
    if (pathname.startsWith("/cotizar") || pathname.startsWith("/test-drive")) return;
    // Video del lanzamiento (QR para fábrica): sin pop-up. En launchevent.lynkco.bo la ruta visible es "/".
    if (pathname.startsWith("/lanzamiento") || window.location.hostname.startsWith("launchevent.")) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("lk_popup_seen") === "1";
    } catch {}
    if (seen) return;
    // Espera a que el aviso de cookies esté resuelto para no apilar dos capas.
    let t = 0;
    const arm = () => {
      window.clearTimeout(t);
      // Precarga la foto para que el pop-up aparezca ya completo.
      new Image().src = window.matchMedia("(max-width: 639px)").matches ? popup.imageMobile : popup.image;
      t = window.setTimeout(() => {
        setOpen(true);
        try {
          sessionStorage.setItem("lk_popup_seen", "1");
        } catch {}
      }, 6000);
    };
    let decided = true;
    try {
      decided = !!localStorage.getItem("lk_consent");
    } catch {}
    if (decided) arm();
    window.addEventListener("lk-consent", arm);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("lk-consent", arm);
    };
  }, [pathname, popup.enabled]);

  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    // El foco va al diálogo (sin anillo visible al abrir); Tab entra en los botones.
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !dialogRef.current) return;
      // Mantiene el foco dentro del diálogo mientras está abierto.
      const items = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const close = () => setOpen(false);

  return (
    <div className="fixed inset-0 z-[400] flex items-end justify-center p-3 sm:items-center sm:p-6" role="presentation">
      <button type="button" aria-label="Cerrar" tabIndex={-1} className="popup-scrim absolute inset-0 cursor-default bg-scrim/75 backdrop-blur-[6px]" onClick={close} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
        aria-describedby="popup-body"
        tabIndex={-1}
        className="popup-card relative max-h-[calc(100svh-1.5rem)] w-full max-w-[860px] overflow-y-auto overscroll-contain rounded-[var(--radius-card)] border border-rule bg-paper-2 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.8)] outline-none"
      >
        <div className="relative aspect-[32/15] overflow-hidden sm:aspect-[2/1]">
          <picture>
            <source media="(max-width: 639px)" srcSet={popup.imageMobile} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={popup.image}
              alt=""
              width={2880}
              height={1080}
              className="popup-image absolute inset-0 h-full w-full object-cover object-[100%_55%]"
            />
          </picture>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-paper-2 via-paper-2/40 to-transparent" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[oklch(10%_0.004_170/0.55)] to-transparent" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/brand/lynkco-logo-white.svg" alt="" width={170} height={25} className="absolute left-6 top-6 h-4 w-auto opacity-90 sm:left-10 sm:top-8 sm:h-[18px]" />
        </div>

        <div className="relative -mt-8 flex flex-col px-6 pb-7 sm:-mt-14 sm:px-10 sm:pb-10">
          <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">{popup.eyebrow}</p>
          <h2 id="popup-title" className="mt-3 text-[length:clamp(1.9rem,4.4vw,2.9rem)] leading-[1] tracking-[-0.04em]">
            <span className="block">{popup.title}</span>
            <span className="block text-ink-2">{popup.titleAccent}</span>
          </h2>
          <p id="popup-body" className="mt-4 max-w-[44ch] text-ink-2">{popup.body}</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-rule pt-5 text-[var(--text-sm)] text-ink">
            {popup.facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="text-ink-2"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href={popup.cta.href} className="btn btn-primary" onClick={close}>
              {popup.cta.label}
            </Link>
            <button type="button" onClick={close} className="btn btn-ghost">
              Ahora no
            </button>
          </div>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Cerrar promoción"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-[oklch(100%_0_0/0.18)] bg-[oklch(10%_0.004_170/0.45)] text-ink backdrop-blur-md transition-colors duration-[var(--dur-short)] hover:bg-[oklch(10%_0.004_170/0.7)] sm:right-5 sm:top-5"
        >
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
