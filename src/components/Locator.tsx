"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { cities, citySlug, directionsHref, locations, mapEmbedSrc, whatsappHref, type Location } from "@/content/site";
import { track } from "@/lib/track";

function MapFrame({ loc }: { loc: Location }) {
  if (!loc.embedQuery) return null;
  return (
    <iframe
      key={loc.id}
      title={`Mapa de ${loc.name}, ${loc.city}`}
      src={mapEmbedSrc(loc.embedQuery)}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="h-full min-h-[320px] w-full border-0 [filter:grayscale(0.6)_invert(0.9)_hue-rotate(180deg)_contrast(0.95)]"
    />
  );
}

const desktopQuery = "(min-width: 64rem)";
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(desktopQuery);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  );
}

export function Locator({ initialKind = "ventas", initialCity }: { initialKind?: "ventas" | "servicio"; initialCity?: string }) {
  const isDesktop = useIsDesktop();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [kind, setKind] = useState<"ventas" | "servicio">(initialKind);
  const list = useMemo(() => locations.filter((l) => l.kind === kind), [kind]);
  const [selectedId, setSelectedId] = useState(
    () => list.find((l) => citySlug(l.city) === initialCity && l.embedQuery)?.id ?? list[0].id,
  );
  const selected = list.find((l) => l.id === selectedId) ?? list[0];

  // Si se llegó desde una ciudad de la portada, baja hasta ella.
  useEffect(() => {
    if (!initialCity) return;
    const t = window.setTimeout(() => document.getElementById(initialCity)?.scrollIntoView({ block: "start" }), 150);
    return () => window.clearTimeout(t);
  }, [initialCity]);

  const switchKind = (k: "ventas" | "servicio") => {
    setKind(k);
    setSelectedId(locations.find((l) => l.kind === k)!.id);
  };

  return (
    <div className="flex flex-col gap-10">
      <div role="tablist" aria-label="Tipo de sucursal" className="inline-flex self-start rounded-full bg-paper-2 p-1">
        {(
          [
            ["ventas", "Showrooms"],
            ["servicio", "Servicio técnico"],
          ] as const
        ).map(([k, label], i, all) => (
          <button
            key={k}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            id={`tab-${k}`}
            type="button"
            role="tab"
            aria-selected={kind === k}
            aria-controls="panel-sucursales"
            tabIndex={kind === k ? 0 : -1}
            onClick={() => switchKind(k)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              e.preventDefault();
              const next = (i + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length;
              switchKind(all[next][0]);
              tabRefs.current[next]?.focus();
            }}
            className={`min-h-11 whitespace-nowrap rounded-full px-4 text-[var(--text-sm)] font-bold sm:px-6 transition-colors duration-[var(--dur-short)] ${
              kind === k ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-10" role="tabpanel" id="panel-sucursales" aria-labelledby={`tab-${kind}`}>
          {cities
            .filter((c) => list.some((l) => l.city === c))
            .map((city) => (
              <div key={city} id={citySlug(city)} className="flex scroll-mt-[calc(var(--nav-h)+24px)] flex-col gap-3">
                <h2 className="text-[length:var(--text-xl)]">{city}</h2>
                <ul className="flex flex-col">
                  {list
                    .filter((l) => l.city === city)
                    .sort((a, b) => Number(!!a.soon) - Number(!!b.soon))
                    .map((l) => {
                      const isSel = l.id === selected.id;
                      return (
                        <li key={l.id} className="border-t border-rule last:border-b">
                          <div className={`flex flex-col gap-3 py-5 ${l.soon ? "opacity-70" : ""}`}>
                            <button
                              type="button"
                              disabled={!l.embedQuery}
                              aria-pressed={isSel}
                              onClick={() => setSelectedId(l.id)}
                              className="flex min-h-11 items-center justify-between gap-4 text-left disabled:cursor-default"
                            >
                              <span className={`text-[length:var(--text-md)] font-bold ${isSel && l.embedQuery ? "text-accent" : ""}`}>{l.name}</span>
                              {l.soon && <span className="shrink-0 text-[var(--text-sm)] text-ink-2">{l.soon}</span>}
                            </button>
                            {l.address && <p className="text-ink-2">{l.address}</p>}
                            {!l.soon && (
                              <div className="flex flex-wrap gap-x-5 gap-y-2 text-[var(--text-sm)]">
                                {l.embedQuery && (
                                  <a href={directionsHref(l.embedQuery)} target="_blank" rel="noopener noreferrer" aria-label={`Cómo llegar a ${l.name}, ${l.city}`} className="link-underline inline-flex min-h-11 items-center font-bold">
                                    Cómo llegar
                                  </a>
                                )}
                                <a
                                  href={whatsappHref(
                                    kind === "ventas"
                                      ? `Hola, quiero información del showroom ${l.name} de Lynk & Co en ${l.city}.`
                                      : `Hola, quiero agendar un servicio en el ${l.name} de Lynk & Co.`,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`WhatsApp sobre ${l.name}, ${l.city}`}
                                  className="link-underline inline-flex min-h-11 items-center"
                                  onClick={() => track("whatsapp_click", { location: "sucursal", branch: l.id })}
                                >
                                  WhatsApp
                                </a>
                              </div>
                            )}
                            {isSel && l.embedQuery && !isDesktop && (
                              <div className="overflow-hidden rounded-[var(--radius-media)] pr-0 max-sm:mr-14">
                                <MapFrame loc={l} />
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-[calc(var(--nav-h)+24px)] flex h-[min(680px,calc(100svh-var(--nav-h)-48px))] flex-col overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
            <p className="flex items-baseline justify-between gap-4 px-5 py-4" aria-live="polite">
              <span className="font-bold">{selected.name}</span>
              <span className="text-[var(--text-sm)] text-ink-2">{selected.city}</span>
            </p>
            <div className="min-h-0 flex-1">{isDesktop && <MapFrame loc={selected} />}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Permite enlazar directo a la pestaña de servicio técnico (?tipo=servicio).
export function LocatorFromParams() {
  const params = useSearchParams();
  return (
    <Locator
      key={`${params.get("tipo") ?? ""}-${params.get("ciudad") ?? ""}`}
      initialKind={params.get("tipo") === "servicio" ? "servicio" : "ventas"}
      initialCity={params.get("ciudad") ?? undefined}
    />
  );
}
