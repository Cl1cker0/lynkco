"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

type Item = { src: string; alt: string };

const SPEED = 38; // px por segundo
const RESUME_MS = 5_000; // vuelve a moverse 5 s después del último toque
const COPIES = 3; // la tira se repite para que nunca tenga fin

// Galería infinita: avanza sola, se detiene en cuanto la persona la toca, arrastra o usa
// las flechas, y retoma a los 5 segundos. Con movimiento reducido no avanza sola.
export function GalleryRail({ items, name, uniform }: { items: Item[]; name: string; uniform?: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0, id: 0 });
  const paused = useRef(false);
  const resumeTimer = useRef(0);
  const speed = useRef({ v: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const [dragging, setDragging] = useState(false);

  // Ancho de una vuelta completa (una copia de las fotos, con su separación).
  const setWidth = () => {
    const el = rail.current;
    if (!el) return 0;
    const kids = el.children;
    const first = kids[0] as HTMLElement | undefined;
    const nextSet = kids[items.length] as HTMLElement | undefined;
    return first && nextSet ? nextSet.offsetLeft - first.offsetLeft : 0;
  };

  // Mantiene la posición dentro de la copia del medio, sin salto visible.
  const wrap = () => {
    const el = rail.current;
    const w = setWidth();
    if (!el || !w) return 0;
    let shift = 0;
    if (el.scrollLeft < w * 0.5) shift = w;
    else if (el.scrollLeft > w * 1.5) shift = -w;
    if (shift) el.scrollLeft += shift;
    return shift;
  };

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pause = () => {
    paused.current = true;
    speed.current.v = 0;
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      paused.current = false;
    }, RESUME_MS);
  };

  // Arranca en la copia del medio y avanza en cada cuadro.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const start = () => {
      el.scrollLeft = setWidth();
    };
    start();
    const onResize = () => wrap();
    window.addEventListener("resize", onResize);

    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.1 });
    io.observe(el);

    let last = performance.now();
    let carry = 0;
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const run = visible && !paused.current && !reduce() && !drag.current.active && !tween.current?.isActive();
      // Acelera y frena con suavidad en lugar de arrancar de golpe.
      const target = run ? SPEED : 0;
      speed.current.v += (target - speed.current.v) * Math.min(1, dt * 2.5);
      if (speed.current.v > 0.5) {
        carry += speed.current.v * dt;
        const step = Math.floor(carry);
        if (step) {
          el.scrollLeft += step;
          carry -= step;
          wrap();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resumeTimer.current);
      tween.current?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = () => Array.from(rail.current?.children ?? []) as HTMLElement[];
  const positions = () => {
    const c = cards();
    const first = c[0]?.offsetLeft ?? 0;
    return c.map((x) => x.offsetLeft - first);
  };
  const nearest = (pos: number[], left: number) =>
    pos.reduce((best, p, k) => (Math.abs(p - left) < Math.abs(pos[best] - left) ? k : best), 0);

  const glide = (to: number) => {
    const el = rail.current;
    if (!el) return;
    tween.current?.kill();
    tween.current = gsap.to(el, {
      scrollLeft: to,
      duration: reduce() ? 0 : 0.7,
      ease: "power3.out",
      onComplete: () => {
        wrap();
      },
    });
  };

  // Flechas: una foto hacia cada lado.
  const step = (dir: number) => {
    const el = rail.current;
    if (!el) return;
    pause();
    tween.current?.kill();
    wrap();
    const pos = positions();
    glide(pos[Math.max(0, Math.min(pos.length - 1, nearest(pos, el.scrollLeft) + dir))]);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    pause();
    tween.current?.kill();
    if (e.pointerType !== "mouse" || e.button !== 0 || !rail.current) return;
    wrap();
    drag.current = { active: true, moved: false, x: e.clientX, left: rail.current.scrollLeft, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = rail.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      setDragging(true);
      el.setPointerCapture(d.id);
    }
    if (d.moved) {
      el.scrollLeft = d.left - dx;
      d.left += wrap();
    }
  };
  const end = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    pause();
    if (!d.moved) return;
    rail.current?.releasePointerCapture(e.pointerId);
    setDragging(false);
    const el = rail.current;
    if (!el) return;
    const dx = e.clientX - d.x;
    const pos = positions();
    const from = nearest(pos, d.left);
    let i = nearest(pos, el.scrollLeft);
    if (i === from && Math.abs(dx) > 50) i += dx < 0 ? 1 : -1;
    glide(pos[Math.max(0, Math.min(pos.length - 1, i))]);
  };

  const arrow =
    "flex h-11 w-11 items-center justify-center rounded-full border border-rule text-ink transition-colors duration-[var(--dur-short)] hover:border-ink hover:bg-ink hover:text-paper";

  const strip = Array.from({ length: COPIES }, (_, copy) => items.map((g, i) => ({ ...g, copy, i }))).flat();

  return (
    <>
      <div className="mb-10 flex items-end justify-between gap-6 px-[var(--gutter)]">
        <h2 id="galeria-titulo" className="text-[length:var(--text-3xl)]">Galería</h2>
        <div className="hidden gap-2 md:flex">
          <button type="button" className={arrow} onClick={() => step(-1)} aria-label="Foto anterior">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
          <button type="button" className={arrow} onClick={() => step(1)} aria-label="Foto siguiente">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      </div>
      <div
        ref={rail}
        tabIndex={0}
        role="region"
        aria-label={`Galería de fotos del ${name}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onWheel={(e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && pause()}
        onTouchStart={pause}
        onKeyDown={pause}
        onFocus={pause}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className={`flex gap-4 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? "cursor-grabbing select-none" : "cursor-grab"
        }`}
      >
        {strip.map((g) => (
          <figure
            key={`${g.copy}-${g.src}`}
            aria-hidden={g.copy !== 1 || undefined}
            className={`relative shrink-0 overflow-hidden rounded-[var(--radius-media)] bg-paper-2 ${
              uniform
                ? "aspect-video w-[86vw] md:w-[clamp(44rem,42vw,66rem)]"
                : `aspect-[4/3] ${g.i % 3 === 0 ? "w-[82vw] md:w-[clamp(46rem,44vw,68rem)]" : "w-[70vw] md:w-[clamp(30rem,29vw,45rem)]"}`
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={g.src}
              alt={g.copy === 1 ? g.alt : ""}
              loading="lazy"
              draggable={false}
              width={uniform ? 1920 : 1600}
              height={uniform ? 1080 : 1200}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
          </figure>
        ))}
      </div>
    </>
  );
}
