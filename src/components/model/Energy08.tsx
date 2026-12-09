"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { FilmVideo } from "@/components/FilmVideo";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { track } from "@/lib/track";
import { Icon, Price, Range, dec, group, icons } from "./EnergySection";

// Sección de ahorro del 08 (híbrido enchufable): parte de los kilómetros en modo eléctrico
// y el resto en modo híbrido, comparado con un SUV a gasolina.
// Consumo híbrido de 5,5 L/100 km y batería de 38,2 kWh / 185 km WLTC tomados de la ficha técnica.
const DEFAULTS = { km: 15000, ev: 60, gas: 6.96, elec: 0.99, eff: 9, cons: 20, hyb: 5.5, loss: 10 };

export function Energy08() {
  const [v, setV] = useState(DEFAULTS);
  const set = (k: keyof typeof DEFAULTS) => (n: number) => setV((s) => ({ ...s, [k]: n }));
  const used = useRef(false);

  const evKm = (v.km * v.ev) / 100;
  const hybKm = v.km - evKm;
  const suvY = v.eff ? (v.km / v.eff) * v.gas : 0;
  const carY = ((evKm * v.cons) / 100) * (v.elec / (1 - v.loss / 100)) + ((hybKm * v.hyb) / 100) * v.gas;
  const saveY = suvY - carY;
  const saves = saveY >= 0;
  const pct = suvY > 0 ? Math.abs(saveY / suvY) * 100 : 0;
  const max = Math.max(suvY, carY, 1);

  // La cifra grande cuenta hasta el nuevo valor en lugar de saltar.
  const amountRef = useRef<HTMLSpanElement>(null);
  const shown = useRef({ n: Math.abs(saveY) });
  useEffect(() => {
    const el = amountRef.current;
    const target = Math.abs(saveY);
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current.n = target;
      el.textContent = group(target);
      return;
    }
    const tw = gsap.to(shown.current, {
      n: target,
      duration: 0.7,
      ease: "power3.out",
      overwrite: true,
      onUpdate: () => {
        el.textContent = group(shown.current.n);
      },
    });
    return () => {
      tw.kill();
    };
  }, [saveY]);

  useEffect(() => {
    if (used.current || v === DEFAULTS) return;
    used.current = true;
    track("calculator_use", { model: "08" });
  }, [v]);

  const msg = `Hola, usé la calculadora de ahorro del Lynk & Co 08 en la web. Recorro ${group(v.km)} km al año, ${v.ev} % en modo eléctrico, y el ahorro estimado frente a un SUV a gasolina es de Bs ${group(saveY)} al año. Me gustaría recibir más información.`;

  return (
    <section id="ahorro" aria-labelledby="ahorro-titulo" className="scroll-mt-14 border-t border-rule py-24 md:py-32">
      <div className="container-site flex flex-col gap-20 md:gap-28">
        {/* Introducción sobre video de ruta */}
        <div className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-rule bg-paper-2">
          <div className="relative aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[66%]">
            <FilmVideo
              src1080="/media/08/energy/road-1080.mp4"
              src720="/media/08/energy/road-720.mp4"
              poster="/media/08/energy/road-poster.webp"
              alt="Lynk & Co 08 en una carretera abierta al atardecer"
              className="absolute inset-0"
              controlClass="right-4 top-4 lg:bottom-6 lg:right-6 lg:top-auto"
            />
            <div aria-hidden="true" className="energy-fade pointer-events-none absolute inset-0" />
          </div>
          <div className="relative z-[1] flex flex-col gap-10 px-6 pb-8 sm:px-8 md:px-12 md:pb-12 lg:min-h-[640px] lg:max-w-[54%] lg:justify-center lg:py-16">
            <div className="flex flex-col gap-5">
              <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">Tecnología híbrida enchufable</p>
              <h2 id="ahorro-titulo" className="max-w-[12ch] text-[length:clamp(2.5rem,5vw,4.5rem)] leading-[0.98]">
                Conduce más. Ahorra más.
              </h2>
              <p className="max-w-[34ch] text-[length:var(--text-lg)] text-ink-2">
                La eficiencia de un eléctrico. <br className="hidden sm:block" />
                La libertad de llegar más lejos.
              </p>
            </div>
            <dl className="grid gap-0 sm:grid-cols-3 sm:gap-6">
              {[
                ["Hasta", "230", "km", "Autonomía eléctrica (CLTC)"],
                ["Hasta", "1.400", "km", "Autonomía combinada (CLTC)"],
                ["DC 30–80 %", "14–15", "min", "Carga rápida"],
              ].map(([pre, val, unit, label]) => (
                <div key={label} className="flex items-end justify-between gap-4 border-t border-rule py-4 sm:flex-col sm:items-stretch sm:justify-start sm:gap-1 sm:pb-0 sm:pt-5">
                  <dt className="order-last max-w-[16ch] text-right text-[var(--text-sm)] text-ink-2 sm:max-w-none sm:text-left">{label}</dt>
                  <dd className="flex flex-col gap-1">
                    <span className="text-[var(--text-xs)] text-muted">{pre}</span>
                    <span className="figure-num whitespace-nowrap text-[length:clamp(2rem,3.4vw,2.75rem)]">
                    {val}
                    <span className="ml-1 text-[length:var(--text-sm)] font-normal tracking-normal sm:text-[length:var(--text-base)]">{unit}</span>
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="max-w-[60ch] text-[var(--text-xs)] text-muted">
              Autonomías máximas correspondientes a la versión 230 Ultra, según ciclo CLTC. Tiempo de carga según versión y condiciones de carga. Los resultados reales pueden variar.
            </p>
          </div>
        </div>

        {/* Dos maneras de usarlo */}
        <div className="grid gap-12 md:grid-cols-2 md:gap-6">
          {[
            ["/media/08/energy/daily-white.webp", "Lynk & Co 08 blanco circulando por una avenida", "Eléctrico en tu día a día.", "Disfruta de una conducción silenciosa y eficiente, sin consumir gasolina cuando conduces exclusivamente en modo eléctrico."],
            ["/media/08/energy/open-road.webp", "Lynk & Co 08 en una carretera abierta", "Libertad para ir más lejos.", "La versatilidad de su sistema híbrido enchufable te permite explorar nuevos destinos, incluso cuando no hay un punto de carga cerca."],
          ].map(([src, alt, title, body]) => (
            <figure key={title} className="flex flex-col gap-5">
              <div className="relative aspect-[2/1] overflow-hidden rounded-[var(--radius-media)] bg-paper-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} loading="lazy" width={1920} height={960} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <figcaption className="flex flex-col gap-2">
                <h3 className="text-[length:var(--text-xl)]">{title}</h3>
                <p className="max-w-[46ch] text-ink-2">{body}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Calculadora */}
        <div className="flex flex-col gap-6">
          <div data-animate className="grid overflow-hidden rounded-[var(--radius-card)] border border-rule bg-paper-2 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="flex flex-col gap-9 p-6 sm:p-8 md:p-12">
              <div className="flex flex-col gap-4">
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">Calculadora de ahorro</p>
                <h3 className="max-w-[16ch] text-[length:var(--text-3xl)]">Descubre cuánto puedes ahorrar.</h3>
                <p className="max-w-[46ch] text-ink-2">
                  Compara el costo estimado de energía del Lynk & Co 08 con el de un SUV a gasolina, según tus hábitos de conducción y carga.
                </p>
              </div>
              <Range label="Kilómetros recorridos al año" value={v.km} min={5000} max={50000} step={1000} display={`${group(v.km)} km`} ends={["5.000 km", "50.000 km"]} onChange={set("km")} />
              <Range label="Porcentaje de kilómetros en modo eléctrico" value={v.ev} min={0} max={100} step={5} display={`${v.ev} %`} ends={["0 %", "100 %"]} onChange={set("ev")} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Price label="Precio de gasolina" unit="Bs/L" value={v.gas} onChange={set("gas")} />
                <Price label="Precio de electricidad" unit="Bs/kWh" value={v.elec} onChange={set("elec")} />
              </div>
              <details className="group border-t border-rule pt-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
                  Supuestos de cálculo
                  <svg width="12" height="8" viewBox="0 0 10 6" aria-hidden="true" className="transition-transform duration-[var(--dur-short)] group-open:rotate-180">
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </summary>
                <div className="flex flex-col gap-8 pt-6">
                  <Range label="Rendimiento del SUV a gasolina" value={v.eff} min={5} max={20} step={1} display={`${v.eff} km/L`} ends={["5 km/L", "20 km/L"]} onChange={set("eff")} />
                  <Range label="Consumo eléctrico del 08" value={v.cons} min={15} max={28} step={0.5} display={`${dec(v.cons, 1)} kWh/100 km`} onChange={set("cons")} />
                  <Range label="Consumo del 08 en modo híbrido" value={v.hyb} min={4} max={9} step={0.1} display={`${dec(v.hyb, 1)} L/100 km`} onChange={set("hyb")} />
                  <Range label="Pérdidas de carga" value={v.loss} min={0} max={20} step={1} display={`${v.loss} %`} onChange={set("loss")} />
                </div>
              </details>
            </div>

            <div className="relative flex flex-col gap-10 border-t border-rule bg-paper p-6 sm:p-8 md:p-12 lg:border-l lg:border-t-0">
              <div aria-hidden="true" className="calc-glow pointer-events-none absolute inset-0" />

              <div className="relative flex flex-col gap-3" aria-live="polite">
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">
                  {saves ? "Ahorro anual estimado" : "Costo adicional anual estimado"}
                </p>
                <p className="figure-num flex items-baseline gap-3 leading-[0.9] text-[length:clamp(3.5rem,9vw,6.5rem)]">
                  <span className="text-[length:var(--text-lg)] font-normal tracking-normal text-ink-2">Bs</span>
                  <span ref={amountRef}>{group(saveY)}</span>
                </p>
                <p className="text-ink-2">
                  {suvY > 0 ? `${group(pct)} % ${saves ? "de ahorro" : "más"} estimado en costos de energía` : "Comparación no disponible"}
                </p>
              </div>

              <div className="relative flex flex-col gap-5">
                {(
                  [
                    ["SUV a gasolina", suvY, "bg-dim"],
                    ["Lynk & Co 08", carY, "bg-ink"],
                  ] as const
                ).map(([label, val, color]) => (
                  <div key={label} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-4 text-[var(--text-sm)]">
                      <span className={label === "Lynk & Co 08" ? "font-bold" : "text-ink-2"}>{label}</span>
                      <span className="tabular-nums">
                        <b>Bs {group(val)}</b>
                        <span className="text-muted"> · {dec(val / Math.max(v.km, 1))} Bs/km</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--color-wash-on-dark)]">
                      <div
                        className={`h-full rounded-full ${color} transition-[width] duration-700 ease-[var(--ease-out)]`}
                        style={{ width: `${(val / max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <dl className="relative grid grid-cols-2 gap-6 border-t border-rule pt-6">
                {[
                  [saves ? "Ahorro mensual estimado" : "Costo mensual adicional", saveY / 12],
                  [saves ? "Ahorro estimado en 5 años" : "Costo en 5 años", saveY * 5],
                ].map(([label, val]) => (
                  <div key={label as string} className="flex flex-col-reverse gap-1">
                    <dt className="min-h-[3em] text-[var(--text-sm)] text-ink-2 sm:min-h-0">{label as string}</dt>
                    <dd className="figure-num text-[length:var(--text-xl)]">
                      <span className="mr-1.5 text-[length:var(--text-sm)] font-normal tracking-normal text-ink-2">Bs</span>
                      {group(val as number)}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="relative mt-auto flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link href="/test-drive?modelo=08" className="btn btn-primary justify-center">Agendar test drive</Link>
                <WhatsAppLink message={msg} source="calculadora" className="btn btn-ghost justify-center">Enviar por WhatsApp</WhatsAppLink>
              </div>
            </div>
          </div>
          <p className="max-w-[90ch] text-[var(--text-xs)] text-muted">
            Valores referenciales. El cálculo considera únicamente combustible y electricidad; no incluye mantenimiento, seguros ni otros costos. El resultado depende del consumo, los hábitos de carga y las tarifas. La proyección a cinco años supone condiciones constantes.
          </p>
        </div>

        {/* Respaldo */}
        <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:gap-16">
          <div className="flex flex-col gap-5">
            <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">Garantía y respaldo</p>
            <h3 className="text-[length:var(--text-3xl)]">
              <span className="block">Tu tranquilidad.</span>
              <span className="block sm:whitespace-nowrap">Nuestro compromiso.</span>
            </h3>
          </div>
          <div className="flex flex-col gap-8">
            <ul className="grid gap-10 sm:grid-cols-2 sm:gap-8">
              {[
                [icons.shield, "5 años o 125.000 km", "Garantía. Lo que ocurra primero. Sujeto a términos y condiciones de garantía."],
                [icons.pin, "Respaldo de General Automotors", "Servicio técnico en Santa Cruz, El Alto, La Paz y Cochabamba."],
              ].map(([d, title, body]) => (
                <li key={title} className="flex flex-col gap-4 border-t border-rule pt-6">
                  <span className="text-ink-2"><Icon d={d} /></span>
                  <p className="text-[length:var(--text-xl)] font-bold leading-[1.05] tracking-[-0.025em]">{title}</p>
                  <p className="text-ink-2">{body}</p>
                </li>
              ))}
            </ul>
            <Link href="/showrooms?tipo=servicio" className="link-underline inline-flex min-h-11 items-center gap-1.5 self-start text-[var(--text-sm)] font-bold">
              Ver centros de servicio <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
