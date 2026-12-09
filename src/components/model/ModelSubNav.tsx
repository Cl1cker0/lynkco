"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Model } from "@/content/models";

const sections = [
  { id: "diseno", label: "Diseño" },
  { id: "colores", label: "Colores" },
  { id: "interior", label: "Interior" },
  { id: "tecnologia", label: "Tecnología" },
  { id: "seguridad", label: "Seguridad" },
  { id: "ahorro", label: "Ahorro" },
  { id: "versiones", label: "Versiones" },
  { id: "ficha", label: "Ficha técnica" },
];

export function ModelSubNav({ model }: { model: Model }) {
  const [active, setActive] = useState<string>("");
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
        // Por encima de la primera sección (en el hero) no hay ninguna activa.
        if (els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.45) setActive("");
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // En pantallas angostas, mantiene visible la pestaña activa.
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>(`[data-target="${active}"]`);
    if (!nav || !link) return;
    const left = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    nav.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);

  // Lleva a la sección sin escribir "#" en la dirección.
  const goTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="sticky top-[var(--nav-h)] z-[200] border-b border-rule bg-paper">
      <div className="container-site flex h-14 items-center gap-6">
        <p className="hidden shrink-0 font-bold md:block">{model.name}</p>
        <nav ref={navRef} aria-label={`Secciones del ${model.name}`} className="relative -mx-2 min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          <ul className="flex gap-1 px-2 text-[var(--text-sm)]">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  data-target={s.id}
                  onClick={() => goTo(s.id)}
                  aria-current={active === s.id ? "true" : undefined}
                  className={`flex min-h-11 items-center rounded-full px-3 transition-colors duration-[var(--dur-short)] hover:text-ink ${
                    active === s.id ? "bg-paper-3 text-ink" : "text-ink-2"
                  }`}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden shrink-0 items-center gap-4 md:flex">
          <Link href={`/test-drive?modelo=${model.slug}`} className="link-underline text-[var(--text-sm)] font-bold">Test Drive</Link>
          <Link href={`/cotizar?modelo=${model.slug}`} className="btn btn-primary min-h-[38px] px-4">Cotizar</Link>
        </div>
      </div>
    </div>
  );
}
