"use client";

import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// Aparición al hacer scroll en todo el sitio: títulos, textos, tarjetas e imágenes suben
// y se revelan en cascada. Lo que ya está en pantalla al cargar no se toca.
const TEXT =
  "main section h2:not(.sr-only), main section h3, main section > div > p, main [data-animate]";
const BLOCK =
  "main section article, main section figure, main section dl > div, main section li, main section .btn";
const MEDIA = "main section img.object-cover";
const SKIP = "[data-pin], [data-no-reveal], header, nav, form, .pillars-stack";

export function Reveals() {
  const pathname = usePathname();

  useGSAP(
    () => {
      // Espera a que la página termine de hidratarse antes de tocar estilos.
      let mm: gsap.MatchMedia | null = null;
      let timer = 0;
      const start = () => (timer = window.setTimeout(init, 80));
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start, { once: true });
      return () => {
        window.removeEventListener("load", start);
        window.clearTimeout(timer);
        mm?.revert();
      };

      function init() {
        mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const vh = window.innerHeight;
          const below = (el: Element) =>
            !el.closest(SKIP) && el.getBoundingClientRect().top > vh * 0.92;
          const seen = new Set<Element>();
          const pick = (sel: string) =>
            gsap.utils.toArray<HTMLElement>(sel).filter((el) => {
              if (seen.has(el) || !below(el)) return false;
              // Evita animar a la vez un bloque y su contenido.
              for (const s of seen)
                if (s.contains(el) || el.contains(s)) return false;
              seen.add(el);
              return true;
            });

          const blocks = pick(BLOCK);
          const texts = pick(TEXT);
          const media = gsap.utils
            .toArray<HTMLElement>(MEDIA)
            .filter(
              (el) => !el.closest(SKIP) && el.getBoundingClientRect().top > vh,
            );

          const items = [...texts, ...blocks];
          gsap.set(items, { autoAlpha: 0, y: 36 });
          ScrollTrigger.batch(items, {
            start: "top 90%",
            once: true,
            onEnter: (els) =>
              gsap.to(els, {
                autoAlpha: 1,
                y: 0,
                duration: 1,
                ease: "expo.out",
                stagger: 0.08,
                overwrite: true,
                clearProps: "transform,visibility",
              }),
          });

          media.forEach((img) => {
            gsap.fromTo(
              img,
              { scale: 1.12 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: img,
                  start: "top bottom",
                  end: "bottom 60%",
                  scrub: 0.6,
                },
              },
            );
          });

          const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
          return () => window.clearTimeout(t);
        });
      }
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
