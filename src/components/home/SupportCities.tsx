import Link from "next/link";
import { cities, citySlug, locations, supportMessage } from "@/content/site";

export function SupportCities() {
  const counts = cities.map((c) => ({
    city: c,
    ventas: locations.filter((l) => l.city === c && l.kind === "ventas" && !l.soon).length,
    servicio: locations.filter((l) => l.city === c && l.kind === "servicio").length,
  }));
  return (
    <section aria-labelledby="respaldo-titulo" className="py-24 md:py-32">
      <div className="container-site grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--nav-h)+40px)] lg:self-start">
          <h2 id="respaldo-titulo" className="max-w-[16ch] text-[length:var(--text-3xl)]">{supportMessage.title}</h2>
          <p className="max-w-[44ch] text-ink-2">{supportMessage.body}</p>
          <Link href="/showrooms" className="btn btn-ghost self-start">Encontrar mi showroom</Link>
        </div>
        <ul className="flex flex-col">
          {counts.map((c) => (
            <li key={c.city} className="border-t border-rule last:border-b">
              <Link
                href={`/showrooms?ciudad=${citySlug(c.city)}`}
                aria-label={`Ver showrooms y servicio técnico en ${c.city}`}
                className="group flex items-center justify-between gap-4 py-6 sm:gap-6"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                  <span className="text-[length:var(--text-3xl)] font-bold tracking-[-0.03em] transition-transform duration-[var(--dur-long)] ease-[var(--ease-out)] group-hover:translate-x-2">
                    {c.city}
                  </span>
                  <span className="text-[var(--text-sm)] text-ink-2 transition-colors duration-[var(--dur-short)] group-hover:text-ink sm:shrink-0 sm:text-right">
                    {c.ventas} {c.ventas === 1 ? "showroom" : "showrooms"}
                    {c.servicio > 0 && (
                      <>
                        <br />
                        {c.servicio} servicio técnico
                      </>
                    )}
                  </span>
                </span>
                <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rule text-ink transition-colors duration-[var(--dur-short)] group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
