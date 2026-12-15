import Link from "next/link";

const perks = [
  {
    label: "Garantía",
    title: "5 años o 125.000 km",
    body: "En cada Lynk & Co, con protección desde el primer kilómetro.",
    image: "/media/z20/features/seats-white.webp",
    alt: "Asientos delanteros claros del Lynk & Co Z20",
    seal: true,
  },
  {
    label: "Carga en casa",
    title: "Instalación del cargador incluida",
    body: "Con tu Z20 instalamos el cargador en tu domicilio, sin costo.",
    image: "/media/z20/features/charging-port-h.webp",
    alt: "Puerto de carga abierto del Lynk & Co Z20",
  },
  {
    label: "Servicio técnico",
    title: "En cuatro ciudades",
    body: "Santa Cruz, La Paz, El Alto y Cochabamba, con el respaldo de General Automotors.",
    image: "/media/z20/features/exterior-front.webp",
    alt: "Lynk & Co Z20 beige en una sala de exhibición",
  },
];

// Respaldo de compra: foto de cierre a todo ancho, tres beneficios con foto y la firma de General Automotors.
export function WarrantyBand() {
  return (
    <section aria-labelledby="garantia-titulo" className="relative isolate bg-paper pb-24 md:pb-32">
      <div className="relative overflow-hidden">
        <div className="relative aspect-[4/3] overflow-hidden md:absolute md:inset-y-0 md:left-[30%] md:right-0 md:aspect-auto lg:left-[34%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/z20/features/design-rear-led-hd.webp"
            alt="Lynk & Co Z20 plata visto desde atrás, con sus luces traseras encendidas"
            width={2400}
            height={1800}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[58%_60%]"
          />
          <div aria-hidden="true" className="warranty-scrim absolute inset-0" />
        </div>
        <div className="container-site relative -mt-6 pb-40 md:mt-0 md:flex md:min-h-[clamp(34rem,48vw,46rem)] md:items-center md:pb-48 md:pt-24">
          <div className="max-w-[36rem]">
            <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">El respaldo que mereces</p>
            <h2 id="garantia-titulo" className="mt-5 text-[length:clamp(2.6rem,4.4vw,4.75rem)] leading-[1] tracking-[-0.045em]">
              <span className="block">Tu tranquilidad.</span>
              <span className="block text-ink-2">Nuestro compromiso.</span>
            </h2>
            <p className="mt-6 max-w-[38ch] text-[length:var(--text-md)] text-ink">Una experiencia premium que va más allá de conducir.</p>
          </div>
        </div>
      </div>

      <div className="container-site relative z-10 -mt-28 md:-mt-36">
        <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
          {perks.map((p) => (
            <li key={p.label} className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-rule bg-paper-2">
              <div className="relative aspect-[16/10] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.alt}
                  width={1448}
                  height={1086}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[var(--dur-long)] ease-[var(--ease-out)] group-hover:scale-[1.03]"
                />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-paper-2 to-transparent" />
                {p.seal && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/media/brand/garantia-5-anos-blanco.webp"
                    alt="Sello de garantía General Automotors: 5 años o 125.000 km"
                    width={600}
                    height={599}
                    loading="lazy"
                    className="absolute right-4 top-4 h-auto w-[4.5rem] drop-shadow-[0_6px_18px_rgb(0_0_0/0.45)] md:w-20"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 px-6 pb-7 md:px-7">
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">{p.label}</p>
                <h3 className="text-balance text-[length:var(--text-xl)] leading-[1.1] tracking-[-0.02em]">{p.title}</h3>
                <p className="text-ink-2">{p.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col gap-8 border-t border-rule pt-10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/brand/ga-logo-horizontal-white.webp" alt="General Automotors" width={600} height={150} loading="lazy" className="h-auto w-[9.5rem] md:w-[12rem]" />
            <span aria-hidden="true" className="hidden h-10 w-px bg-rule sm:block" />
            <p className="text-[var(--text-xs)] font-bold uppercase leading-relaxed tracking-[0.24em] text-ink-2">
              Con el respaldo de
              <br />
              General Automotors
            </p>
          </div>
          <Link href="/showrooms?tipo=servicio" className="btn btn-ghost self-start md:self-auto">Ver centros de servicio</Link>
        </div>
      </div>
    </section>
  );
}
