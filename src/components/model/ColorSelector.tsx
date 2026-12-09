"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Paint } from "@/content/models";
import { gsap, useGSAP } from "@/lib/gsap";

function Swatches({ paints, active, onSelect, label }: { paints: Paint[]; active: number; onSelect: (i: number) => void; label: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + paints.length) % paints.length;
    onSelect(next);
    refs.current[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKey} className="flex flex-wrap gap-x-6 gap-y-4">
      {paints.map((p, i) => (
        <button
          key={p.slug}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={i === active}
          tabIndex={i === active ? 0 : -1}
          onClick={() => onSelect(i)}
          className="group flex min-h-11 items-center gap-3 text-[var(--text-sm)]"
        >
          <span
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-[var(--dur-short)] ${
              i === active ? "border-accent" : "border-rule group-hover:border-ink-2"
            }`}
          >
            <span className="h-6 w-6 rounded-full" style={{ background: p.swatch }} />
          </span>
          <span className={i === active ? "font-bold text-ink" : "text-ink-2 group-hover:text-ink"}>{p.name}</span>
        </button>
      ))}
    </div>
  );
}

// Selector exterior: el nombre del color, enorme, queda detrás del auto
// y el piso del estudio toma el tono de la pintura elegida.
export function ExteriorSelector({ paints, modelName }: { paints: Paint[]; modelName: string }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP({ scope: root });

  const select = contextSafe((i: number) => {
    if (i === active) return;
    setActive(i);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo("[data-paint-name]", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.42, ease: "power3.out" });
  });

  const paint = paints[active];
  return (
    <div ref={root} className="flex flex-col gap-10">
      <div className="relative isolate aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-paper-2 sm:aspect-[16/9]">
        <p
          data-paint-name
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[6%] -z-10 select-none text-center text-[length:var(--text-giant)] font-bold leading-none tracking-[-0.05em] text-rule"
        >
          {paint.name}
        </p>
        <div
          aria-hidden="true"
          className="absolute inset-x-[12%] bottom-[8%] -z-10 h-[26%] rounded-[50%] opacity-40 blur-3xl transition-[background-color] duration-[var(--dur-long)]"
          style={{ backgroundColor: paint.glow }}
        />
        {paints.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.slug}
            src={p.image}
            alt={i === active ? p.alt : ""}
            aria-hidden={i !== active}
            width={2000}
            height={1125}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-contain px-[4%] pb-[4%] pt-[14%] transition-opacity duration-[var(--dur-long)] ease-[var(--ease-in-out)] ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <p className="text-ink-2" aria-live="polite">
          {modelName} en <span className="font-bold text-ink">{paint.name.toLowerCase()}</span>
        </p>
        <Swatches paints={paints} active={active} onSelect={select} label={`Color exterior del ${modelName}`} />
      </div>
    </div>
  );
}

export function InteriorSelector({ interiors, modelName }: { interiors: Paint[]; modelName: string }) {
  const [active, setActive] = useState(0);
  const finish = interiors[active];
  return (
    <div className="flex flex-col gap-8">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
        {interiors.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.slug}
            src={p.image}
            alt={i === active ? p.alt : ""}
            aria-hidden={i !== active}
            width={1920}
            height={1080}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[var(--dur-long)] ease-[var(--ease-in-out)] ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <p className="text-ink-2" aria-live="polite">
          Interior <span className="font-bold text-ink">{finish.name.toLowerCase()}</span>
        </p>
        {interiors.length > 1 && (
          <Swatches paints={interiors} active={active} onSelect={setActive} label={`Color interior del ${modelName}`} />
        )}
      </div>
    </div>
  );
}
