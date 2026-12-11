import Link from "next/link";
import { site } from "@/content/site";
import { EmailLink } from "@/components/EmailLink";

const icons: Record<string, React.ReactNode> = {
  Facebook: <path d="M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V11H7v4h3v9h4v-9h3l1-4h-4V8.6c0-.4.3-.6.6-.6z" />,
  Instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.7" r="1.1" />
    </>
  ),
  YouTube: <path d="M22.5 7.2a2.8 2.8 0 0 0-2-2C18.8 4.8 12 4.8 12 4.8s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2C1.1 8.9 1.1 12 1.1 12s0 3.1.4 4.8a2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM9.8 15.1V8.9l5.7 3.1-5.7 3.1z" />,
  TikTok: <path d="M15.5 3c.4 2.4 1.9 3.9 4.5 4.1v3.4c-1.6 0-3.1-.5-4.4-1.3v6.3c0 3.4-2.6 5.5-5.5 5.5A5.4 5.4 0 0 1 4.6 15c0-3.3 2.9-5.8 6.3-5.3v3.5c-1.5-.4-2.9.6-2.9 2 0 1.2.9 2.1 2.1 2.1 1.3 0 2.1-.9 2.1-2.3V3h3.3z" />,
};

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper">
      <div className="container-site grid gap-12 py-16 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] md:py-20">
        <div className="flex flex-col gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" width={170} height={25} className="h-6 w-auto self-start" />
          <div className="flex flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/brand/ga-logo-horizontal-white.webp" alt="General Automotors" width={900} height={248} className="h-auto w-[200px] self-start" />
            <p className="text-[var(--text-sm)] text-ink-2">Representante oficial en Bolivia</p>
          </div>
        </div>

        <nav aria-label="Pie de página" className="grid grid-cols-1 gap-x-6 gap-y-3 text-[var(--text-sm)] min-[400px]:grid-cols-2 md:grid-cols-1">
          <Link className="link-underline self-start text-ink-2 hover:text-ink" href="/z20">Lynk & Co Z20</Link>
          <Link className="link-underline self-start text-ink-2 hover:text-ink" href="/08">Lynk & Co 08</Link>
          <Link className="link-underline self-start text-ink-2 hover:text-ink" href="/test-drive">Test Drive</Link>
          <Link className="link-underline self-start text-ink-2 hover:text-ink" href="/showrooms">Showrooms y Servicio</Link>
          <Link className="link-underline self-start text-ink-2 hover:text-ink" href="/cotizar">Cotizar ahora</Link>
          <Link className="link-underline self-start text-ink-2 hover:text-ink" href="/privacidad">Privacidad</Link>
        </nav>

        <div className="flex flex-col gap-4">
          <p className="text-[var(--text-sm)] text-ink-2">Contacto</p>
          <EmailLink source="footer" className="link-underline self-start text-[length:var(--text-md)] text-ink hover:text-ink" />
          <p className="mt-4 text-[var(--text-sm)] text-ink-2">Síguenos</p>
          <ul className="flex gap-3">
            {site.social.map((s) => (
              <li key={s.name}>
                {s.href ? (
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Lynk & Co Bolivia en ${s.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-rule text-ink transition-colors duration-[var(--dur-short)] hover:border-ink"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icons[s.name]}</svg>
                  </a>
                ) : (
                  <span
                    title={`${s.name}: cuenta en preparación`}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-rule text-muted"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icons[s.name]}</svg>
                    <span className="sr-only">{`${s.name}: cuenta en preparación`}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container-site">
        <div className="flex flex-col gap-4 border-t border-rule py-6 pb-24 text-[var(--text-xs)] text-muted md:flex-row md:items-end md:justify-between md:gap-8 md:pb-6 md:pr-20">
          <div className="flex flex-col gap-2">
            <p>© 2026 Lynk & Co Bolivia. General Automotors, representante oficial de Lynk & Co en Bolivia.</p>
            <p>Imágenes de referencia. Equipamiento según versión.</p>
          </div>
          <p className="shrink-0">
            Hecho por{" "}
            <a href="https://santacruzweb.org" target="_blank" rel="noopener" className="link-underline font-bold text-ink-2 hover:text-ink">
              Santa Cruz Web
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
