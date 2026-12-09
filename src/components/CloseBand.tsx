import Link from "next/link";
import { WhatsAppLink } from "@/components/WhatsAppLink";

const labels = [
  { slug: "z20", name: "Z20", note: "100 % eléctrico", pos: "left-[52%] top-[80%]" },
  { slug: "08", name: "08", note: "Híbrido enchufable", pos: "left-[79%] top-[80%]" },
] as const;

// Cierre de la home y de showrooms: los dos modelos en estudio, con la invitación al test drive.
export function CloseBand({ title = "Maneja un Lynk & Co", model }: { title?: string; model?: "z20" | "08" }) {
  const q = model ? `?modelo=${model}` : "";
  const msg = model
    ? `Hola, quiero agendar un test drive del Lynk & Co ${model === "z20" ? "Z20" : "08"}.`
    : "Hola, quiero agendar un test drive de Lynk & Co.";
  return (
    <section aria-labelledby="cierre-titulo" className="relative isolate w-full overflow-hidden border-t border-rule bg-paper xl:aspect-[8/3] xl:max-h-[56rem]">
      <div className="container-site relative z-10 pt-24 xl:absolute xl:inset-0 xl:flex xl:items-center xl:pt-0">
        <div className="max-w-[46rem]">
          <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">Test drive</p>
          <h2 id="cierre-titulo" className="mt-5 text-[length:clamp(2.6rem,4.2vw,4.5rem)] leading-[1] tracking-[-0.045em]">
            <span className="block">{title}</span>
            <span className="block text-ink-2">en tu ciudad.</span>
          </h2>
          <p className="mt-6 max-w-[40ch] text-[length:var(--text-md)] text-ink">
            Elige el modelo, la ciudad y el horario. Te confirmamos la cita por WhatsApp.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={`/test-drive${q}`} className="btn btn-primary">Agendar test drive</Link>
            <WhatsAppLink message={msg} source="cierre" className="btn btn-ghost bg-[oklch(17%_0.004_170_/_0.55)] backdrop-blur-md">
              Escribir por WhatsApp
            </WhatsAppLink>
          </div>
        </div>
      </div>

      <div className="relative -mt-4 aspect-[32/15] overflow-hidden xl:absolute xl:inset-0 xl:-z-10 xl:mt-0 xl:aspect-auto">
        <picture>
          <source media="(max-width: 1279px)" srcSet="/media/home/testdrive-duo-m.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/home/testdrive-duo.webp"
            alt="Lynk & Co Z20 y Lynk & Co 08 blancos con techo negro, juntos en un estudio oscuro"
            width={2880}
            height={1080}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
        </picture>
        <div aria-hidden="true" className="closing-scrim-left absolute inset-0" />
        {labels.map((l) => (
          <Link
            key={l.slug}
            href={`/${l.slug}`}
            className={`group absolute hidden flex-col gap-1 border-l border-[var(--color-line-on-dark)] pl-4 transition-colors duration-[var(--dur-short)] hover:border-ink xl:flex ${l.pos}`}
          >
            <span className="text-[length:var(--text-xl)] font-bold leading-none tracking-[-0.02em]">{l.name}</span>
            <span className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2 transition-colors duration-[var(--dur-short)] group-hover:text-ink">{l.note}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
