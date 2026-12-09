import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <>
    <SiteHeader />
    <main id="contenido">
    <section className="flex min-h-[80svh] items-end pt-[calc(var(--nav-h)+56px)]">
      <div className="container-site flex flex-col gap-8 pb-24 md:pb-32">
        <p className="figure-num text-[length:var(--text-giant)] leading-none text-rule" aria-hidden="true">404</p>
        <h1 className="max-w-[18ch] text-[length:var(--text-3xl)]">Esta página no existe o cambió de lugar</h1>
        <p className="max-w-[44ch] text-ink-2">Revisa la dirección o sigue por aquí: conoce los modelos, agenda tu test drive o encuentra el showroom más cercano.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">Ir al inicio</Link>
          <Link href="/z20" className="btn btn-ghost">Lynk & Co Z20</Link>
          <Link href="/08" className="btn btn-ghost">Lynk & Co 08</Link>
          <Link href="/showrooms" className="btn btn-ghost">Showrooms</Link>
        </div>
      </div>
    </section>
    </main>
    <SiteFooter />
    </>
  );
}
