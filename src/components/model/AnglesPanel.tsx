"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import type { Model } from "@/content/models";

type Angles = NonNullable<Model["angles"]>;

// Botón bajo la galería que abre un panel lateral con la sesión de fotos completa,
// separada por color (y el interior). Se cierra con la X, con Escape o tocando fuera.
export function AnglesPanel({
  angles,
  name,
}: {
  angles: Angles;
  name: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(false);
  const total = angles.reduce((n, a) => n + a.images.length, 0);
  const reduce = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const show = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    setOpen(true);
    document.documentElement.style.overflow = "hidden";
    if (!reduce()) {
      gsap.fromTo(
        d,
        { "--scrim": 0 },
        { "--scrim": 1, duration: 0.5, ease: "power2.out" },
      );
      gsap.fromTo(
        panel.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.7, ease: "expo.out" },
      );
    }
  };

  const hide = () => {
    const d = dialog.current;
    if (!d?.open) return;
    const done = () => {
      d.close();
      setOpen(false);
      document.documentElement.style.overflow = "";
    };
    if (reduce()) return done();
    gsap.to(d, { "--scrim": 0, duration: 0.35, ease: "power2.in" });
    gsap.to(panel.current, {
      xPercent: 100,
      duration: 0.45,
      ease: "power3.in",
      onComplete: done,
    });
  };

  // Al cambiar de color, las fotos entran en cascada y el panel vuelve arriba.
  useEffect(() => {
    if (!open) return;
    panel.current?.scrollTo({ top: 0 });
    const items = grid.current?.children;
    if (!items || reduce()) return;
    gsap.fromTo(
      items,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.06,
        overwrite: true,
      },
    );
  }, [tab, open]);

  useEffect(
    () => () => void (document.documentElement.style.overflow = ""),
    [],
  );

  const onTabKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (k !== "ArrowRight" && k !== "ArrowLeft" && k !== "Home" && k !== "End")
      return;
    e.preventDefault();
    const n = angles.length;
    const next =
      k === "Home"
        ? 0
        : k === "End"
          ? n - 1
          : (tab + (k === "ArrowRight" ? 1 : -1) + n) % n;
    setTab(next);
    tabs.current[next]?.focus();
  };

  const current = angles[tab];

  return (
    <>
      <div className="mt-12 flex justify-center px-[var(--gutter)]">
        <button
          type="button"
          onClick={show}
          aria-haspopup="dialog"
          className="btn btn-ghost group gap-3"
        >
          Ver todos los ángulos
          <span className="text-ink-2 tabular-nums">{total} fotos</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            aria-hidden="true"
            className="transition-transform duration-[var(--dur-short)] group-hover:rotate-90"
          >
            <path
              d="M7 1v12M1 7h12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="angulos-titulo"
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        onClick={(e) => e.target === e.currentTarget && hide()}
        className="angles-dialog m-0 h-dvh max-h-none w-full max-w-none p-0 text-ink"
      >
        <div
          ref={panel}
          className="ml-auto flex h-full w-full flex-col overflow-y-auto overscroll-contain bg-paper md:w-[min(94vw,82rem)] md:border-l md:border-rule"
        >
          <header className="sticky top-0 z-10 border-b border-rule bg-paper/90 px-[var(--gutter)] pt-6 backdrop-blur-xl md:px-12 md:pt-10">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">
                  {name}
                </p>
                <h2
                  id="angulos-titulo"
                  className="mt-3 text-[length:var(--text-3xl)]"
                >
                  Todos los ángulos
                </h2>
              </div>
              <button
                type="button"
                onClick={hide}
                aria-label="Cerrar"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rule transition-colors duration-[var(--dur-short)] hover:border-ink hover:bg-ink hover:text-paper"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  aria-hidden="true"
                >
                  <path
                    d="M1.5 1.5l11 11M12.5 1.5l-11 11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                </svg>
              </button>
            </div>

            <div className="mt-8 flex items-end justify-between gap-6">
              <div
                role="tablist"
                aria-label="Color"
                onKeyDown={onTabKey}
                className="-mx-[var(--gutter)] flex gap-1 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"
              >
                {angles.map((a, i) => {
                  const on = i === tab;
                  return (
                    <button
                      key={a.slug}
                      ref={(el) => void (tabs.current[i] = el)}
                      type="button"
                      role="tab"
                      id={`angulo-tab-${a.slug}`}
                      aria-selected={on}
                      aria-controls="angulo-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => setTab(i)}
                      className={`relative flex shrink-0 items-center gap-2.5 px-3 pb-4 pt-2 text-[var(--text-sm)] font-bold transition-colors duration-[var(--dur-short)] first:pl-0 ${
                        on ? "text-ink" : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 rounded-full border ${on ? "border-ink" : "border-line-on-dark"}`}
                        style={{ background: a.swatch }}
                      />
                      {a.name}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 right-0 h-px origin-left bg-ink transition-transform duration-[var(--dur-long)] ease-out ${
                          on ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p
                className="hidden shrink-0 pb-4 text-[var(--text-sm)] text-ink-2 tabular-nums md:block"
                aria-live="polite"
              >
                {current.images.length} fotos
              </p>
            </div>
          </header>

          <div
            id="angulo-panel"
            role="tabpanel"
            aria-labelledby={`angulo-tab-${current.slug}`}
            className="px-[var(--gutter)] py-8 md:px-12 md:py-12"
          >
            <div
              ref={grid}
              key={current.slug}
              className="grid gap-3 md:grid-cols-2 md:gap-4"
            >
              {open &&
                current.images.map((img, i) => (
                  <figure
                    key={img.src}
                    className={`relative aspect-video overflow-hidden rounded-[var(--radius-media)] bg-paper-2 ${i === 0 ? "md:col-span-2" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                      width={1136}
                      height={639}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </figure>
                ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
