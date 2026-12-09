import Link from "next/link";
import { modelList } from "@/content/models";

// Acceso directo a los dos modelos: cada uno en su estudio, con su color de lanzamiento.
export function ModelsSplit() {
  // Fotos de estudio de General Automotors, con ambos autos a la misma escala.
  const cardImage = {
    z20: { src: "/media/home/z20-studio-1.webp", alt: "Lynk & Co Z20 blanco con techo negro, de perfil en estudio" },
    "08": { src: "/media/home/08-studio.webp", alt: "Lynk & Co 08 blanco con techo negro, de perfil en estudio" },
  } as const;
  return (
    <section aria-labelledby="modelos-titulo" className="py-24 md:py-32">
      <div className="container-site flex flex-col gap-12">
        <h2 id="modelos-titulo" className="max-w-[18ch] text-[length:var(--text-3xl)]">Dos maneras de manejar diferente</h2>
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {modelList.map((m) => {
            const img = cardImage[m.slug];
            return (
              <article key={m.slug} className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
                <div className="relative aspect-[1140/724] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.src}
                    alt={img.alt}
                    width={1600}
                    height={1016}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[var(--dur-long)] ease-[var(--ease-out)] group-hover:scale-[1.025]"
                  />
                  <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-paper-2 to-transparent" />
                </div>
                <div className="flex flex-1 flex-col gap-8 p-7 md:p-9">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[length:var(--text-2xl)]">{m.name}</h3>
                    <p className="text-ink-2">{m.powertrain}</p>
                  </div>
                  <p className="flex flex-col gap-1 border-t border-rule pt-6">
                    <span className="figure-num text-[length:var(--text-figure)]">
                      {m.homeFigure.value}
                      <span className="ml-1.5 text-[length:var(--text-md)] font-normal tracking-normal">{m.homeFigure.unit}</span>
                    </span>
                    <span className="text-[var(--text-sm)] text-muted">{m.homeFigure.label}</span>
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-3">
                    <Link href={`/${m.slug}`} className="btn btn-ghost">
                      Descubrir el {m.slug === "z20" ? "Z20" : "08"}
                    </Link>
                    <Link href={`/cotizar?modelo=${m.slug}`} className="link-underline inline-flex min-h-11 items-center px-2 text-[var(--text-sm)] font-bold">
                      Cotizar
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
