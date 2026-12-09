"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Props = {
  model: "z20" | "08";
  eyebrow: string;
  title: string;
  body: string;
  image: string;
  imageSmall: string;
  alt: string;
  // "left": foto panorámica con el auto a la derecha y el texto a la izquierda.
  align?: "center" | "left";
};

// Cierre de la página del modelo: el auto aparece desde la oscuridad de la página,
// con el titular encima y las dos acciones principales.
export function ClosingHero({ model, eyebrow, title, body, image, imageSmall, alt, align = "center" }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // La foto se acerca suavemente mientras la sección entra en pantalla.
        gsap.fromTo(
          "[data-closing-img]",
          { scale: 1.12, yPercent: 4 },
          { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: 0.6 } },
        );
        gsap.fromTo(
          "[data-closing-line]",
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } },
        );
      });
    },
    { scope: root },
  );

  const actions = (
    <>
      <Link href={`/test-drive?modelo=${model}`} className="btn btn-primary">Agendar test drive</Link>
      <Link href={`/cotizar?modelo=${model}`} className="btn btn-ghost bg-[oklch(17%_0.004_170_/_0.55)] backdrop-blur-md">Cotizar ahora</Link>
    </>
  );

  if (align === "left") {
    return (
      <section ref={root} aria-labelledby="cierre-titulo" data-no-reveal className="relative isolate w-full overflow-hidden bg-paper xl:aspect-[1600/533] xl:min-h-[520px]">
        <div className="container-site relative z-10 pb-4 pt-24 xl:absolute xl:inset-0 xl:flex xl:items-center xl:py-0">
          <div className="max-w-[32rem] md:max-w-[40rem] xl:max-w-[32rem]">
            <p data-closing-line className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">{eyebrow}</p>
            <h2 data-closing-line id="cierre-titulo" className="mt-6 text-balance text-[length:clamp(2.6rem,4.4vw,5rem)] leading-[1] tracking-[-0.045em]">
              {title}
            </h2>
            <p data-closing-line className="mt-5 max-w-[40ch] text-[length:var(--text-md)] text-ink">{body}</p>
            <div data-closing-line className="mt-9 flex flex-wrap gap-3">{actions}</div>
          </div>
        </div>

        <div className="relative -mt-10 aspect-[4/3] overflow-hidden md:aspect-[16/9] xl:absolute xl:inset-0 xl:-z-10 xl:mt-0 xl:aspect-auto">
          <picture>
            <source media="(max-width: 767px)" srcSet={imageSmall} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-closing-img
              src={image}
              alt={alt}
              width={2560}
              height={853}
              loading="lazy"
              className="absolute inset-0 h-full w-full origin-right object-cover object-[60%_50%] md:object-[74%_50%] xl:object-right"
            />
          </picture>
          <div aria-hidden="true" className="closing-scrim-left absolute inset-0" />
        </div>
      </section>
    );
  }

  return (
    <section ref={root} aria-labelledby="cierre-titulo" data-no-reveal className="relative isolate w-full overflow-hidden bg-paper md:aspect-[1920/925] md:min-h-[640px] lg:min-h-[760px]">
      <div className="relative z-10 mx-auto flex max-w-[72rem] flex-col items-center px-[var(--gutter)] pb-4 pt-24 text-center md:pt-[clamp(4rem,5.5vw,7rem)]">
        <p data-closing-line className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">{eyebrow}</p>
        <h2 data-closing-line id="cierre-titulo" className="mt-6 text-balance text-[length:clamp(2.6rem,5.4vw,6rem)] leading-[1] tracking-[-0.045em]">
          {title}
        </h2>
        <p data-closing-line className="mt-5 max-w-[40ch] text-[length:var(--text-md)] text-ink">{body}</p>
        <div data-closing-line className="mt-9 flex flex-wrap justify-center gap-3">{actions}</div>
      </div>

      <div className="relative -mt-16 aspect-[4/3] overflow-hidden md:absolute md:inset-0 md:-z-10 md:mt-0 md:aspect-auto">
        <picture>
          <source media="(max-width: 767px)" srcSet={imageSmall} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-closing-img
            src={image}
            alt={alt}
            width={1920}
            height={925}
            loading="lazy"
            className="absolute inset-0 h-full w-full origin-bottom object-cover object-bottom"
          />
        </picture>
        {/* Funde la foto con el fondo de la página arriba y abajo. */}
        <div aria-hidden="true" className="closing-scrim absolute inset-0" />
      </div>
    </section>
  );
}
