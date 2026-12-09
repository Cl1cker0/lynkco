"use client";

import { useEffect, useRef, useState } from "react";
import { pillars } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// Los cinco pilares: la sección queda fija y cada tramo de scroll cambia el capítulo activo
// y el video del cuadro, en escritorio y en móvil. Con movimiento reducido, se apilan.
export function PillarsSection() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  // Se activa una pantalla antes de llegar: los videos ya cargan y arrancan fuera de vista.
  const [near, setNear] = useState(false);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const n = pillars.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setPinned(true);
        const st = ScrollTrigger.create({
          trigger: "[data-pin]",
          start: "top top",
          end: () => `+=${window.innerHeight * (n - 0.4)}`,
          pin: "[data-pin]",
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress * n;
            setActive(Math.min(n - 1, Math.floor(p)));
            bars.current.forEach((b, i) => b && (b.style.transform = `scaleX(${Math.min(1, Math.max(0, p - i))})`));
          },
        });
        // El cuadro entra creciendo desde el borde al llegar a la sección.
        gsap.fromTo(
          "[data-pillar-frame]",
          { clipPath: "inset(8% 6% 8% 6% round 24px)", scale: 1.08 },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-pin]", start: "top 85%", end: "top top", scrub: true },
          },
        );
        return () => {
          st.kill();
          setPinned(false);
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!pinned || !near) return;
    videos.current.forEach((v, i) => {
      if (!v) return;
      // El activo y el siguiente se cargan completos para que el cambio sea inmediato.
      v.preload = i === active || i === (active + 1) % n ? "auto" : "metadata";
      if (i === active) v.play().catch(() => {});
      else v.pause();
    });
    const list = videos.current;
    return () => list.forEach((v) => v?.pause());
  }, [active, pinned, near, n]);

  const p = pillars[active];

  return (
    <section ref={root} aria-labelledby="pilares-titulo" className="relative">
      <header className="container-site pt-24 md:pt-32">
        <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">Descubre nuestra esencia</p>
        <h2 id="pilares-titulo" className="mt-5 max-w-[20ch] text-balance text-[length:var(--text-3xl)]">
          Una marca. Una visión diferente.
        </h2>
      </header>

      {/* Recorrido fijo */}
      <div data-pin className="pillars-pin min-h-[100svh] items-center overflow-hidden">
        <div className="container-site grid w-full items-center gap-5 pb-8 pt-[calc(var(--nav-h)+1rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-0">
          <ol className="hidden flex-col lg:flex">
            {pillars.map((x, i) => {
              const on = i === active;
              return (
                <li key={x.id} className="border-t border-rule py-5 first:border-t-0 first:pt-0" aria-current={on ? "step" : undefined}>
                  <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-baseline">
                    <span className={`text-[var(--text-sm)] font-bold tabular-nums transition-colors duration-[var(--dur-long)] ${on ? "text-ink" : "text-dim"}`}>0{i + 1}</span>
                    <p className={`text-[length:var(--text-xl)] font-bold leading-[1.1] tracking-[-0.02em] transition-colors duration-[var(--dur-long)] ${on ? "text-ink" : "text-dim"}`}>
                      {x.title}
                    </p>
                  </div>
                  {/* La descripción se despliega solo en el capítulo activo. */}
                  <div className={`grid transition-[grid-template-rows,opacity] duration-[700ms] ease-[var(--ease-out)] ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <p className="overflow-hidden pl-[2.75rem]">
                      <span className="block max-w-[44ch] pt-3 text-ink-2">{x.line}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Móvil: progreso por capítulo */}
          <div className="flex items-center gap-4 lg:hidden" aria-hidden="true">
            <span className="shrink-0 whitespace-nowrap font-bold tabular-nums text-[var(--text-sm)]">
              0{active + 1}
              <span className="font-normal text-muted"> / 0{n}</span>
            </span>
            <span className="flex flex-1 gap-1.5">
              {pillars.map((x, i) => (
                <span key={x.id} className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[var(--color-wash-on-dark)]">
                  <span
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    className="absolute inset-0 origin-left bg-ink"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
              ))}
            </span>
          </div>

          <figure className="flex flex-col gap-5">
            <div data-pillar-frame className="relative aspect-[4/5] max-h-[44svh] w-full overflow-hidden rounded-[var(--radius-media)] bg-paper-2 sm:aspect-[16/10] sm:max-h-none">
              {pillars.map((x, i) => (
                <div
                  key={x.id}
                  className={`absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-out)] ${
                    i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.start} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                  {pinned && (
                    <video
                      ref={(el) => {
                        videos.current[i] = el;
                      }}
                      className="motion-video absolute inset-0 h-full w-full object-cover"
                      src={x.video}
                      poster={x.start}
                      muted
                      loop
                      playsInline
                      preload="none"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[var(--color-scrim-strong)] to-transparent lg:hidden" />
            </div>
            <figcaption key={active} className="pillar-in flex min-h-[9.5rem] flex-col gap-3 max-lg:pr-14 lg:hidden">
              <span className="text-[length:var(--text-xl)] font-bold leading-[1.05] tracking-[-0.025em] text-balance">{p.title}</span>
              <span className="max-w-[52ch] text-ink-2">{p.line}</span>
            </figcaption>
            <p className="hidden items-center gap-4 text-[var(--text-sm)] lg:flex" aria-hidden="true">
              <span className="font-bold tabular-nums">
                0{active + 1}
                <span className="font-normal text-muted"> / 0{n}</span>
              </span>
              <span className="h-px flex-1 bg-rule" />
            </p>
          </figure>
        </div>
      </div>

      {/* Sin movimiento: apilado */}
      <div className="pillars-stack container-site flex-col gap-16 py-24">
        {pillars.map((x) => (
          <article key={x.id} className="flex flex-col gap-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-media)] bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.poster} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            </div>
            <h3 className="text-[length:var(--text-xl)]">{x.title}</h3>
            <p className="text-ink-2">{x.line}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
