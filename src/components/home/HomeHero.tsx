"use client";

import Link from "next/link";
import { useRef } from "react";
import { FilmVideo } from "@/components/FilmVideo";
import { gsap, useGSAP } from "@/lib/gsap";

export function HomeHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-hero-line]",
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.06, delay: 0.15 },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative isolate flex min-h-[100svh] items-end">
      <FilmVideo
        className="absolute inset-0 -z-10"
        src1080="/media/z20/hero-1080-v3.mp4"
        src720="/media/z20/hero-720-v3.mp4"
        portrait="/media/z20/hero-portrait-v3.mp4"
        poster="/media/z20/hero-poster.webp"
        posterPortrait="/media/z20/hero-poster-portrait.webp"
        start="/media/z20/hero-start-v3.webp"
        startPortrait="/media/z20/hero-start-portrait-v3.webp"
        alt="Lynk & Co Z20 en movimiento de noche"
        priority
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 hero-scrim" />
      <div className="container-site flex w-full flex-col gap-10 pb-24 pt-40 md:pb-20 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-[60rem] flex-col gap-6">
          <h1 className="text-[length:var(--text-display)] leading-[0.95] tracking-[-0.035em]">
            <span className="lg:whitespace-nowrap">Lo extraordinario</span> ha llegado.
          </h1>
          <p data-reveal data-hero-line className="max-w-[36ch] text-[length:var(--text-md)] text-ink-2">
            Lynk & Co llega a Bolivia con el Z20 eléctrico y el 08 híbrido enchufable.
          </p>
          <div data-reveal data-hero-line className="flex flex-wrap gap-3">
            <Link href="/cotizar" className="btn btn-primary">Cotizar ahora</Link>
            <Link href="/test-drive" className="btn btn-ghost">Agendar test drive</Link>
          </div>
        </div>
        <nav aria-label="Modelos" data-reveal data-hero-line className="flex shrink-0 gap-8 text-[var(--text-sm)]">
          <Link href="/z20" className="group flex flex-col gap-1">
            <span className="text-[length:var(--text-lg)] font-bold">Z20</span>
            <span className="whitespace-nowrap text-ink-2 group-hover:text-ink">100 % eléctrico</span>
          </Link>
          <Link href="/08" className="group flex flex-col gap-1">
            <span className="text-[length:var(--text-lg)] font-bold">08</span>
            <span className="whitespace-nowrap text-ink-2 group-hover:text-ink">Híbrido enchufable</span>
          </Link>
        </nav>
      </div>
    </section>
  );
}
