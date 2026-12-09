import { SafetyVideo } from "./SafetyVideo";
import { AnglesPanel } from "./AnglesPanel";
import { GalleryRail } from "./GalleryRail";
import type { Feature, Model } from "@/content/models";

function Features({ items, tone = "dark" }: { items: Feature[]; tone?: "dark" | "light" }) {
  if (!items.length) return null;
  const cols = items.length === 1 ? "" : items.length <= 4 ? "md:grid-cols-2" : "md:grid-cols-3";
  return (
    <div className={`grid gap-x-6 gap-y-10 ${cols}`}>
      {items.map((f, i) => (
        <figure key={f.title} className={`flex flex-col gap-4 ${items.length === 3 && i === 0 ? "md:col-span-2" : ""}`}>
          <div className={`relative overflow-hidden rounded-[var(--radius-media)] ${items.length === 3 && i === 0 ? "aspect-[21/9]" : "aspect-[4/3]"} ${tone === "dark" ? "bg-paper-2" : "bg-light-2"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.image} alt={f.alt} loading="lazy" width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <figcaption className="flex flex-col gap-1">
            <span className="font-bold">{f.title}</span>
            {f.body && <span className={tone === "dark" ? "text-ink-2" : "text-light-muted"}>{f.body}</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function FeatureSection({
  id,
  title,
  body,
  items,
  tone = "dark",
  lead,
  children,
}: {
  id: string;
  title: string;
  body: string;
  items: Feature[];
  tone?: "dark" | "light";
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={`scroll-mt-14 py-24 md:py-32 ${tone === "light" ? "on-light" : ""}`}>
      <div className="container-site flex flex-col gap-14">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
          <h2 id={`${id}-titulo`} className="max-w-[18ch] text-[length:var(--text-3xl)]">{title}</h2>
          <p className={`max-w-[48ch] ${tone === "light" ? "text-light-muted" : "text-ink-2"}`}>{body}</p>
        </div>
        {lead}
        <Features items={items} tone={tone} />
        {children}
      </div>
    </section>
  );
}

function Stars() {
  return (
    <span className="flex gap-1.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="drop-shadow-[0_0_10px_oklch(80%_0.12_85_/_0.35)]">
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
        </svg>
      ))}
    </span>
  );
}

export function SafetySection({ model }: { model: Model }) {
  const s = model.safety;
  const n = s.euroNcap;
  return (
    <section id="seguridad" aria-labelledby="seguridad-titulo" className="scroll-mt-14 py-24 md:py-32">
      <div className="container-site flex flex-col gap-20 md:gap-28">
        {n && (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-4">
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">Seguridad · Euro NCAP {n.year}</p>
                <span className="text-gold"><Stars /></span>
                <p className="text-ink-2">5 estrellas · {n.tested}</p>
              </div>
              <h2 id="seguridad-titulo" className="max-w-[16ch] text-[length:var(--text-3xl)]">Diseñado para proteger lo que más importa.</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8">
                {[
                  [n.adult, "Protección de adultos"],
                  [n.child, "Protección infantil"],
                  [n.vru, "Usuarios vulnerables de la vía"],
                  [n.assist, "Asistencia a la seguridad"],
                ].map(([v, label]) => (
                  <div key={label} className="flex flex-col-reverse gap-1 border-t border-rule pt-5">
                    <dt className="text-[var(--text-sm)] text-ink-2">{label}</dt>
                    <dd className="figure-num text-[length:var(--text-figure)]">
                      {v}
                      <span className="ml-0.5 text-[length:var(--text-lg)] font-normal">%</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <a href={n.resultsUrl} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex min-h-11 items-center gap-1.5 self-start font-bold">
                Ver resultados oficiales <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="flex flex-col gap-4">
              <SafetyVideo src={n.video} poster={n.poster} title={`Pruebas de choque del ${model.name}`} duration={model.slug === "z20" ? "0:52" : "1:12"} model={model.slug} />
              <a href={n.videoUrl} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex min-h-11 items-center gap-1.5 self-start text-[var(--text-sm)]">
                Ver video oficial de las pruebas de seguridad <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        )}
        <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col gap-6">
            {n ? (
              <h3 className="max-w-[18ch] text-[length:var(--text-2xl)]">{s.assistTitle ?? "Asistencias que te acompañan"}</h3>
            ) : (
              <h2 id="seguridad-titulo" className="max-w-[16ch] text-[length:var(--text-3xl)]">{s.title}</h2>
            )}
            <p className="max-w-[44ch] text-ink-2">{s.body}</p>
            <ul className="flex flex-col">
              {s.list.map((item) => (
                <li key={item} className="border-t border-rule py-3 last:border-b">{item}</li>
              ))}
            </ul>
          </div>
          <Features items={s.items} />
        </div>
      </div>
    </section>
  );
}

export function ChargingSection({ model }: { model: Model }) {
  const c = model.charging;
  return (
    <section aria-labelledby="carga-titulo" className="border-t border-rule py-24 md:py-32">
      <div className="container-site grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center">
        {c.image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-media)] bg-paper-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt={c.alt ?? ""} loading="lazy" width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}
        <div className="flex flex-col gap-6">
          <h2 id="carga-titulo" className="max-w-[18ch] text-[length:var(--text-3xl)]">{c.title}</h2>
          <p className="max-w-[46ch] text-ink-2">{c.body}</p>
          <div className="flex items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/brand/garantia-5-anos-blanco.webp" alt="Garantía de 5 años o 125.000 km" width={600} height={597} loading="lazy" className="h-auto w-28 shrink-0" />
            <p className="max-w-[28ch] text-ink-2">Respaldo de General Automotors en cada kilómetro.</p>
          </div>
          <ul className="flex flex-col">
            {model.warranty.map((w) => (
              <li key={w} className="border-t border-rule py-3 font-bold last:border-b">{w}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Gallery({ model }: { model: Model }) {
  if (!model.gallery.length) return null;
  return (
    <section aria-labelledby="galeria-titulo" className="py-24 md:py-32">
      <GalleryRail items={model.gallery} name={model.name} uniform={model.galleryUniform} />
      {model.angles?.length ? <AnglesPanel angles={model.angles} name={model.name} /> : null}
    </section>
  );
}

export function SpecsSection({ model }: { model: Model }) {
  return (
    <section id="ficha" aria-labelledby="ficha-titulo" className="scroll-mt-14 border-t border-rule py-24 md:py-32">
      <div className="container-site flex flex-col gap-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="ficha-titulo" className="text-[length:var(--text-3xl)]">Ficha técnica</h2>
          <a href={model.ficha} download className="btn btn-ghost self-start">
            Descargar ficha técnica (PDF)
          </a>
        </div>
        <div className="flex flex-col">
          {model.specs.map((g, gi) => (
            <details key={g.title} open={gi === 0} className="group border-t border-rule last:border-b">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[length:var(--text-lg)] font-bold [&::-webkit-details-marker]:hidden">
                {g.title}
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0 transition-transform duration-[var(--dur-short)] group-open:rotate-45">
                  <path d="M7 0v14M0 7h14" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </summary>
              <div className="overflow-x-auto pb-6">
                <table className="w-full table-fixed border-collapse text-left text-[var(--text-xs)] sm:text-[var(--text-sm)]">
                  <caption className="sr-only">{g.title}</caption>
                  <thead>
                    <tr className="border-b border-rule text-ink-2">
                      <th scope="col" className="w-2/5 py-2 pr-3 font-normal sm:w-1/2">Especificación</th>
                      {model.versions.map((v) => (
                        <th key={v.id} scope="col" className="py-2 pr-4 font-normal">{v.short}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {g.rows.map((r) => (
                      <tr key={r.label} className="border-b border-rule last:border-0">
                        <th scope="row" className="py-3 pr-4 font-normal text-ink-2">{r.label}</th>
                        <td className="py-3 pr-4 tabular-nums">{r.values[0]}</td>
                        <td className="py-3 pr-4 tabular-nums">{r.values[1]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </div>
        <p className="max-w-[80ch] text-[var(--text-xs)] text-muted">{model.footnote}</p>
      </div>
    </section>
  );
}
