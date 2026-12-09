"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Model } from "@/content/models";
import { whatsappMessage } from "@/content/models";
import { whatsappHref } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { track } from "@/lib/track";

function parseNum(v: string) {
  return parseFloat(v.replace(/\./g, "").replace(",", "."));
}
function formatLike(template: string, n: number) {
  const decimals = template.includes(",") ? template.split(",")[1].length : 0;
  return n.toLocaleString("es-BO", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: template.includes(".") });
}

export function VersionsSection({ model }: { model: Model }) {
  const [active, setActive] = useState(1);
  const root = useRef<HTMLElement>(null);
  const { contextSafe } = useGSAP({ scope: root });
  const version = model.versions[active];

  const select = contextSafe((i: number) => {
    if (i === active) return;
    const from = model.versions[active].figures;
    setActive(i);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    requestAnimationFrame(() => {
      gsap.utils.toArray<HTMLElement>("[data-vfig]").forEach((el, idx) => {
        const target = el.dataset.vfig || "0";
        const start = parseNum(from[idx]?.value ?? target);
        const o = { n: start };
        gsap.to(o, { n: parseNum(target), duration: 0.5, ease: "power2.out", onUpdate: () => (el.textContent = formatLike(target, o.n)), onComplete: () => { el.textContent = target; } });
      });
    });
  });

  return (
    <section ref={root} id="versiones" aria-labelledby="versiones-titulo" className="on-light scroll-mt-14 py-24 md:py-32">
      <div className="container-site flex flex-col gap-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <h2 id="versiones-titulo" className="max-w-[18ch] text-[length:var(--text-3xl)]">{model.versionsIntro?.title ?? "Dos versiones, una decisión fácil"}</h2>
            <p className="max-w-[48ch] text-light-muted">{model.versionsIntro?.body ?? "Cambia de versión y mira cómo cambian las cifras."}</p>
          </div>
          <div role="radiogroup" aria-label={`Versión del ${model.name}`} className="inline-flex self-start rounded-full bg-light-2 p-1">
            {model.versions.map((v, i) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={i === active}
                tabIndex={i === active ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
                  e.preventDefault();
                  const n = model.versions.length;
                  const next = (i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : n - 1)) % n;
                  select(next);
                  (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                }}
                className={`min-h-11 rounded-full px-6 text-[var(--text-sm)] font-bold transition-colors duration-[var(--dur-short)] ${
                  i === active ? "bg-light-ink text-light" : "text-light-muted hover:text-light-ink"
                }`}
              >
                {v.short}
              </button>
            ))}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">{`Mostrando la versión ${model.versions[active].short}`}</p>
        {version.tagline && (
          <div key={version.id} className="pillar-in -mb-4 flex flex-col gap-2">
            <p className="text-[length:var(--text-xl)] font-bold leading-[1.05] tracking-[-0.025em]">{version.tagline.title}</p>
            <p className="text-light-muted">{version.tagline.line}</p>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {version.figures.map((f) => (
            <div key={f.label} className="flex flex-col-reverse gap-1 border-t border-light-rule pt-5">
              <dt className="text-[var(--text-sm)] text-light-muted">{f.label}</dt>
              <dd className="figure-num text-[length:var(--text-figure)]">
                <span data-vfig={f.value}>{f.value}</span>
                {f.unit && <span className="ml-1.5 text-[length:var(--text-md)] font-normal tracking-normal">{f.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse text-left text-[var(--text-xs)] sm:text-[var(--text-sm)]">
              <caption className="sr-only">Comparación de versiones del {model.name}</caption>
              <thead>
                <tr className="border-b border-light-rule">
                  <th scope="col" className="w-2/5 py-3 pr-3 font-normal text-light-muted">Comparación</th>
                  {model.versions.map((v, i) => (
                    <th key={v.id} scope="col" className={`py-3 pr-3 ${i === active ? "font-bold text-light-ink" : "font-normal text-light-muted"}`}>
                      {v.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {model.compare.map((r) => (
                  <tr key={r.label} className="border-b border-light-rule">
                    <th scope="row" className="w-2/5 py-3 pr-3 font-normal">{r.label}</th>
                    {r.values.map((val, i) => (
                      <td key={i} className={`py-3 pr-4 tabular-nums ${i === active ? "font-bold" : "text-light-muted"}`}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-8">
            {model.versions[1].extras && (
              <div className="flex flex-col gap-4">
                <h3 className="text-[length:var(--text-lg)]">Lo que suma el {model.versions[1].short}</h3>
                <ul className="flex flex-col">
                  {model.versions[1].extras.map((e) => (
                    <li key={e} className="border-t border-light-rule py-3 last:border-b">{e}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Link href={`/cotizar?modelo=${model.slug}&version=${version.id}`} className="btn btn-primary">
                Cotizar el {version.short}
              </Link>
              <a
                href={whatsappHref(whatsappMessage(model, version))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                onClick={() => track("whatsapp_click", { location: "versiones", model: model.slug, version: version.id })}
              >
                Consultar por WhatsApp
              </a>
            </div>
            <p className="text-[var(--text-xs)] text-light-muted">
              {model.footnote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
