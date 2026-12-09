"use client";

import Link from "next/link";
import { useRef } from "react";
import { FilmVideo } from "@/components/FilmVideo";
import type { Model } from "@/content/models";
import { gsap, useGSAP } from "@/lib/gsap";

function parseNum(v: string) {
  return parseFloat(v.replace(/\./g, "").replace(",", "."));
}
function formatLike(template: string, n: number) {
  const decimals = template.includes(",") ? template.split(",")[1].length : 0;
  return n.toLocaleString("es-BO", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: template.includes(".") });
}

export function ModelHero({ model }: { model: Model }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.15 });
        tl.fromTo("[data-hero-line]", { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.06 });
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = el.dataset.count || "0";
          const end = parseNum(target);
          const o = { n: 0 };
          el.textContent = formatLike(target, 0);
          tl.to(o, { n: end, duration: 1.1, ease: "power3.out", onUpdate: () => (el.textContent = formatLike(target, o.n)), onComplete: () => { el.textContent = target; } }, 0.25);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate flex min-h-[100svh] items-end">
      <FilmVideo
        className="absolute inset-0 -z-10"
        src1080={model.hero.video1080}
        src720={model.hero.video720}
        portrait={model.hero.portrait}
        poster={model.hero.poster}
        posterPortrait={model.hero.posterPortrait}
        start={model.hero.start}
        startPortrait={model.hero.startPortrait}
        alt={`${model.name} en movimiento`}
        priority
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 hero-scrim" />
      <div className="container-site flex w-full flex-col gap-12 pb-24 pt-40 md:pb-20">
        <div className="flex flex-col gap-5">
          <h1 className="text-[length:var(--text-display)] leading-[0.95] tracking-[-0.035em]">{model.headline}</h1>
          <div data-reveal data-hero-line className="flex flex-wrap gap-3">
            <Link href={`/cotizar?modelo=${model.slug}`} className="btn btn-primary">Cotizar ahora</Link>
            <Link href={`/test-drive?modelo=${model.slug}`} className="btn btn-ghost">Agendar test drive</Link>
          </div>
        </div>
        <dl data-reveal data-hero-line className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[var(--color-line-on-dark)] pt-8 md:grid-cols-4">
          {model.keyFigures.map((f) => (
            <div key={f.label} className="flex flex-col-reverse gap-1">
              <dt className="text-[var(--text-sm)] text-ink-2">{f.label}</dt>
              {f.stars ? (
                <dd className="figure-num flex h-[1em] items-center gap-[0.08em] text-[length:var(--text-figure)] text-gold" aria-label="5 de 5 estrellas">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg key={i} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[0.5em] w-[0.5em]">
                      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
                    </svg>
                  ))}
                </dd>
              ) : (
                <dd className="figure-num text-[length:var(--text-figure)]">
                  <span data-count={f.value}>{f.value}</span>
                  {f.unit && <span className="ml-1.5 text-[length:var(--text-md)] font-normal tracking-normal">{f.unit}</span>}
                </dd>
              )}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
