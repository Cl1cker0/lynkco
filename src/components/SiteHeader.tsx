"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";

const mobileLinks = [
  { href: "/", label: "Inicio" },
  { href: "/z20", label: "Lynk & Co Z20", note: "100 % eléctrico", img: "/media/home/z20-card-blanco.webp", w: 1116, h: 390 },
  { href: "/08", label: "Lynk & Co 08", note: "Híbrido enchufable", img: "/media/home/08-card.webp", w: 1504, h: 533 },
  { href: "/test-drive", label: "Test Drive" },
  { href: "/showrooms", label: "Showrooms y Servicio" },
];

function SwedishBadge() {
  // Distintivo Swedish Technology (sujeto a aprobación de marca).
  return (
    <span className="hidden items-center gap-2 text-[var(--text-xs)] leading-tight text-ink-2 xl:flex">
      <span>
        Swedish
        <br />
        technology
      </span>
      <svg width="26" height="18" viewBox="0 0 16 10" aria-hidden="true" className="shrink-0 rounded-[2px]">
        <rect width="16" height="10" fill="var(--color-se-blue)" />
        <rect x="5" width="2" height="10" fill="var(--color-se-yellow)" />
        <rect y="4" width="16" height="2" fill="var(--color-se-yellow)" />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modelsOpen, setModelsOpen] = useState(false);
  const modelsRef = useRef<HTMLLIElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenuOpen(false);
    setModelsOpen(false);
  }

  useEffect(() => {
    if (!modelsOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === "Escape") setModelsOpen(false);
        return;
      }
      if (!modelsRef.current?.contains(e.target as Node)) setModelsOpen(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [modelsOpen]);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    document.body.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setMenuOpen(false);
      if (e.key !== "Tab" || !headerRef.current) return;
      // Con el menú abierto, el foco recorre solo el encabezado y el menú.
      const items = Array.from(headerRef.current.querySelectorAll<HTMLElement>("a[href], button")).filter((el) => el.offsetParent !== null);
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
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Menú móvil: la cortina baja, las filas suben una a una y los autos entran deslizándose.
  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.set(menuRef.current, { visibility: "visible" })
        .fromTo(menuRef.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: reduce ? 0 : 0.7, ease: "expo.inOut" })
        .fromTo("[data-menu-text]", { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: reduce ? 0 : 0.8, stagger: 0.06 }, reduce ? 0 : 0.28)
        .fromTo("[data-menu-row]", { borderColor: "transparent" }, { borderColor: "var(--color-rule)", duration: reduce ? 0 : 0.6, stagger: 0.06 }, "<")
        .fromTo("[data-menu-car]", { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: reduce ? 0 : 0.9, stagger: 0.06 }, reduce ? 0 : 0.4)
        .fromTo("[data-menu-foot]", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: reduce ? 0 : 0.7 }, reduce ? 0 : 0.55);
      tl.eventCallback("onReverseComplete", () => gsap.set(menuRef.current, { visibility: "hidden" }));
      menuTl.current = tl;
    },
    { scope: headerRef },
  );

  useEffect(() => {
    const tl = menuTl.current;
    if (!tl) return;
    if (menuOpen) tl.timeScale(1).play();
    else if (tl.progress() > 0) tl.timeScale(1.8).reverse();
  }, [menuOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const quoteHref = pathname.startsWith("/08") ? "/cotizar?modelo=08" : pathname.startsWith("/z20") ? "/cotizar?modelo=z20" : "/cotizar";

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-[300] transition-[background-color,border-color] duration-[var(--dur-short)] ${
        solid || menuOpen ? "border-b border-rule bg-paper" : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-site flex h-[var(--nav-h)] items-center gap-3 sm:gap-6">
        <Link href="/" aria-label="Lynk & Co Bolivia, inicio" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={136} height={20} className="h-[18px] w-auto md:h-5" />
        </Link>

        <nav aria-label="Principal" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1 text-[var(--text-sm)]">
            {nav.map((item) =>
              "children" in item ? (
                <li
                  key={item.label}
                  ref={modelsRef}
                  className="relative"
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setModelsOpen(false);
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={modelsOpen}
                    aria-controls="menu-modelos"
                    onClick={() => setModelsOpen((v) => !v)}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 transition-colors duration-[var(--dur-short)] hover:text-ink ${
                      pathname.startsWith("/z20") || pathname.startsWith("/08") ? "text-ink" : "text-ink-2"
                    }`}
                  >
                    {item.label}
                    <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true" className={`transition-transform duration-[var(--dur-short)] ${modelsOpen ? "rotate-180" : ""}`}>
                      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                  <div
                    id="menu-modelos"
                    hidden={!modelsOpen}
                    className="absolute left-1/2 top-full mt-3 w-[36rem] -translate-x-1/2 animate-[menu-drop_.32s_cubic-bezier(.16,1,.3,1)] rounded-[var(--radius-card)] border border-rule bg-paper-2 p-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/.7)]"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {item.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          aria-current={pathname.startsWith(c.href) ? "page" : undefined}
                          className="group relative flex flex-col gap-4 overflow-hidden rounded-[10px] bg-paper-3/40 px-4 pb-4 pt-6 transition-colors duration-[var(--dur-short)] hover:bg-paper-3 aria-[current=page]:bg-paper-3"
                        >
                          <span className="flex h-24 items-end justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={c.img}
                              alt=""
                              width={c.w}
                              height={c.h}
                              loading="lazy"
                              className="max-h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1.5 group-hover:scale-[1.04]"
                            />
                          </span>
                          <span className="flex items-end justify-between gap-3">
                            <span className="flex flex-col gap-0.5">
                              <span className="whitespace-nowrap font-bold text-ink">{c.label}</span>
                              <span className="whitespace-nowrap text-[var(--text-xs)] text-muted">{c.note}</span>
                            </span>
                            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="mb-0.5 shrink-0 text-muted transition-[transform,color] duration-[var(--dur-short)] group-hover:translate-x-0.5 group-hover:text-accent">
                              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`rounded-full px-3.5 py-2 transition-colors duration-[var(--dur-short)] hover:text-ink ${
                      isActive(item.href) ? "text-ink" : "text-ink-2"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-5 lg:ml-2">
          <Link href={quoteHref} className="btn btn-primary min-h-[42px] px-4 sm:px-5">
            <span>Cotizar<span className="max-[359px]:hidden"> ahora</span></span>
          </Link>
          <SwedishBadge />
          <button
            type="button"
            className="burger -mr-2 flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
            data-open={menuOpen || undefined}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-[12px] w-[22px]">
              <span className="burger-line top-0" />
              <span className="burger-line bottom-0" />
            </span>
          </button>
        </div>
      </div>

      <div
        id="menu-movil"
        ref={menuRef}
        inert={!menuOpen}
        aria-hidden={!menuOpen}
        className="invisible fixed inset-x-0 bottom-0 top-[var(--nav-h)] overflow-y-auto overscroll-contain bg-paper lg:hidden"
        style={{ clipPath: "inset(0 0 100% 0)" }}
      >
        <div aria-hidden="true" className="menu-glow pointer-events-none absolute inset-x-0 top-0 h-[60%]" />
        <nav
          aria-label="Menú móvil"
          className="container-site relative flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-4"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setMenuOpen(false)}
        >
          <ul className="flex flex-col">
            {mobileLinks.map((l, i) => {
              const current = isActive(l.href);
              return (
                <li key={l.href} data-menu-row className="border-b border-rule">
                  <Link
                    href={l.href}
                    aria-current={current ? "page" : undefined}
                    className="group flex items-center gap-4 overflow-hidden py-4"
                  >
                    <span className="w-6 shrink-0 self-start pt-2 tabular-nums text-[var(--text-xs)] text-muted">0{i + 1}</span>
                    <span data-menu-text className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className={`text-[length:clamp(1.75rem,8vw,2.4rem)] font-bold leading-[1] tracking-[-0.03em] ${current ? "text-ink" : "text-ink-2"}`}>
                        {l.label}
                      </span>
                      {l.note && <span className="text-[var(--text-sm)] text-muted">{l.note}</span>}
                    </span>
                    {l.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img data-menu-car src={l.img} alt="" width={l.w} height={l.h} loading="lazy" className="h-auto w-[34%] max-w-[9.5rem] shrink-0 object-contain" />
                    ) : (
                      <svg data-menu-car width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0 text-muted">
                        <path d="M4 14L14 4M6 4h8v8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div data-menu-foot className="mt-auto flex flex-col gap-6 pt-10">
            <div className="grid grid-cols-2 gap-3">
              <Link href={quoteHref} className="btn btn-primary w-full justify-center">Cotizar ahora</Link>
              <Link href="/test-drive" className="btn btn-ghost w-full justify-center">Test drive</Link>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-rule pt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/brand/ga-logo-horizontal-white.webp" alt="General Automotors" width={900} height={248} loading="lazy" className="h-auto w-[132px]" />
              <span className="flex items-center gap-2 text-[var(--text-xs)] leading-tight text-ink-2">
                <span className="text-right">
                  Swedish
                  <br />
                  technology
                </span>
                <svg width="26" height="18" viewBox="0 0 16 10" aria-hidden="true" className="shrink-0 rounded-[2px]">
                  <rect width="16" height="10" fill="var(--color-se-blue)" />
                  <rect x="5" width="2" height="10" fill="var(--color-se-yellow)" />
                  <rect y="4" width="16" height="2" fill="var(--color-se-yellow)" />
                </svg>
              </span>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
