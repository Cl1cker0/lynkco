"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { track } from "@/lib/track";

// Sección 7 del Z20: ahorro frente a la gasolina, con la calculadora de General Automotors.

// Formato boliviano fijo (punto de miles, coma decimal) para que servidor y navegador coincidan.
export const group = (n: number) => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const dec = (n: number, d = 2) => {
  const [i, f] = Math.abs(n).toFixed(d).split(".");
  return `${i.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${f}`;
};

const DEFAULTS = { km: 1000, gas: 6.96, elec: 0.99, eff: 9, cons: 17, loss: 10 };

export const icons = {
  fuel: "M6 28V5h13v23M3 28h19M9 9h7v8H9zM19 15h3c2 0 3 2 3 4v3c0 4 5 4 5 0V10l-4-4M3 3l26 26",
  tool: "M19 5a8 8 0 0 0-9 10L3 23a4 4 0 0 0 6 6l8-8a8 8 0 0 0 10-10l-6 6-6-6z",
  home: "M3 14L16 3l13 11M7 12v17h18V12M17 13l-5 8h5l-2 6 7-10h-6z",
  shield: "M16 3l11 4v8c0 8-6 12-11 15C11 27 5 23 5 15V7zM11 16l4 4 7-8",
  plug: "M10 3v8M22 3v8M7 11h18v4c0 6-4 9-9 9s-9-3-9-9zM16 24v6",
  pin: "M16 29S5 19 5 12a11 11 0 0 1 22 0c0 7-11 17-11 17zM20 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
};

export function Icon({ d }: { d: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Range({
  label,
  value,
  min,
  max,
  step,
  display,
  ends,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  ends?: [string, string];
  onChange: (v: number) => void;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-[var(--text-sm)] text-ink-2">{label}</label>
        <output htmlFor={id} className="whitespace-nowrap font-bold tabular-nums">{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range"
        style={{ "--p": `${pct}%` } as React.CSSProperties}
      />
      {ends && (
        <div className="flex justify-between text-[var(--text-xs)] text-muted">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      )}
    </div>
  );
}

export function Price({ label, unit, value, onChange }: { label: string; unit: string; value: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[var(--text-sm)] text-ink-2">{label}</label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step={0.01}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="min-h-12 w-full rounded-[10px] border border-field-edge bg-paper px-4 pr-20 font-bold tabular-nums text-ink transition-colors duration-[var(--dur-short)] hover:border-ink-2"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-sm)] text-muted">{unit}</span>
      </div>
    </div>
  );
}

export function EnergySection() {
  const [v, setV] = useState(DEFAULTS);
  const [annual, setAnnual] = useState(true);
  const set = (k: keyof typeof DEFAULTS) => (n: number) => setV((s) => ({ ...s, [k]: n }));
  const used = useRef(false);

  const gasM = v.eff ? (v.km / v.eff) * v.gas : 0;
  const elecM = (v.km * v.cons) / 100 * v.elec / (1 - v.loss / 100);
  const saveM = gasM - elecM;
  const n = annual ? 12 : 1;
  const max = Math.max(gasM, elecM, 1);
  const pct = gasM > 0 ? Math.abs(saveM / gasM) * 100 : 0;
  const saving = Math.abs(saveM) * n;

  // El ahorro grande cuenta hasta el nuevo valor en lugar de saltar.
  const amountRef = useRef<HTMLSpanElement>(null);
  const shown = useRef({ n: saving });
  useEffect(() => {
    const el = amountRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current.n = saving;
      el.textContent = group(saving);
      return;
    }
    const tw = gsap.to(shown.current, {
      n: saving,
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
  }, [saving]);

  useEffect(() => {
    if (used.current || (v === DEFAULTS && annual)) return;
    used.current = true;
    track("calculator_use", { model: "z20" });
  }, [v, annual]);

  const period = annual ? "al año" : "al mes";
  const msg = `Hola, usé la calculadora de ahorro del Lynk & Co Z20 en la web. Conduzco ${group(v.km)} km al mes y el ahorro estimado frente a la gasolina es de Bs ${group(saving)} ${period}. Me gustaría recibir más información.`;

  return (
    <section id="ahorro" aria-labelledby="ahorro-titulo" className="scroll-mt-14 border-t border-rule py-24 md:py-32">
      <div className="container-site flex flex-col gap-20 md:gap-28">
        {/* Introducción */}
        <div className="grid gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
          <figure className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-media)] bg-paper-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/z20/features/charging-port-h.webp" alt="Puerto de carga abierto del Lynk & Co Z20" loading="lazy" width={1448} height={1086} className="absolute inset-0 h-full w-full object-cover" />
          </figure>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-5">
              <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">Movilidad 100 % eléctrica</p>
              <h2 id="ahorro-titulo" className="max-w-[14ch] text-[length:var(--text-3xl)]">Conduce más. Ahorra más.</h2>
              <p className="max-w-[46ch] text-ink-2">
                Descubre la libertad de conducir sin gasolina, con la comodidad de cargar en casa y la posibilidad de reducir tus gastos en cada kilómetro.
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-4 sm:gap-6">
              {[
                ["530", "km", "Autonomía eléctrica"],
                ["150", "kW", "Carga rápida DC"],
                ["7,2", "kW", "Carga AC en casa"],
              ].map(([val, unit, label]) => (
                <div key={label} className="flex flex-col-reverse gap-1 border-t border-rule pt-5">
                  <dt className="text-[var(--text-xs)] text-ink-2 sm:text-[var(--text-sm)]">{label}</dt>
                  <dd className="figure-num whitespace-nowrap text-[length:clamp(1.75rem,4vw,2.75rem)]">
                    {val}
                    <span className="ml-1 text-[length:var(--text-base)] font-normal tracking-normal">{unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-[var(--text-xs)] text-muted">Valores máximos de referencia; autonomía y carga según versión y condiciones.</p>
          </div>
        </div>

        {/* Beneficios */}
        <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
          {[
            [icons.fuel, "Sin gasolina", "Descubre una forma más eficiente de moverte."],
            [icons.tool, "Menos mantenimiento", "Sin cambios de aceite del motor y con menos componentes mecánicos."],
            [icons.home, "Carga a tu ritmo", "Carga tu vehículo desde la comodidad de tu hogar."],
          ].map(([d, title, body]) => (
            <li key={title} className="flex flex-col gap-4 border-t border-rule pt-6">
              <span className="text-ink-2"><Icon d={d} /></span>
              <h3 className="text-[length:var(--text-lg)]">{title}</h3>
              <p className="max-w-[34ch] text-ink-2">{body}</p>
            </li>
          ))}
        </ul>

        {/* Calculadora */}
        <div className="flex flex-col gap-6">
          <div data-animate className="grid overflow-hidden rounded-[var(--radius-card)] border border-rule bg-paper-2 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <div className="flex flex-col gap-9 p-6 sm:p-8 md:p-12">
              <div className="flex flex-col gap-4">
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">Calculadora de ahorro</p>
                <h3 className="max-w-[16ch] text-[length:var(--text-3xl)]">¿Cuánto podrías ahorrar?</h3>
                <p className="max-w-[44ch] text-ink-2">Cada kilómetro cuenta. Descubre cuánto podrías ahorrar al cambiarte a un Lynk & Co Z20.</p>
              </div>
              <Range label="¿Cuánto conduces al mes?" value={v.km} min={500} max={3000} step={100} display={`${group(v.km)} km`} ends={["500 km", "3.000 km"]} onChange={set("km")} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Price label="Gasolina" unit="Bs/litro" value={v.gas} onChange={set("gas")} />
                <Price label="Electricidad" unit="Bs/kWh" value={v.elec} onChange={set("elec")} />
              </div>
              <Range label="Rendimiento a gasolina" value={v.eff} min={5} max={20} step={1} display={`${v.eff} km/L`} ends={["5 km/L", "20 km/L"]} onChange={set("eff")} />
              <details className="group border-t border-rule pt-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
                  Configuración avanzada
                  <svg width="12" height="8" viewBox="0 0 10 6" aria-hidden="true" className="transition-transform duration-[var(--dur-short)] group-open:rotate-180">
                    <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </summary>
                <div className="flex flex-col gap-8 pt-6">
                  <Range label="Consumo eléctrico supuesto" value={v.cons} min={11.5} max={25} step={0.5} display={`${dec(v.cons, 1)} kWh/100 km`} onChange={set("cons")} />
                  <Range label="Pérdidas de carga" value={v.loss} min={0} max={20} step={1} display={`${v.loss} %`} onChange={set("loss")} />
                </div>
              </details>
            </div>

            <div className="relative flex flex-col gap-10 border-t border-rule bg-paper p-6 sm:p-8 md:p-12 lg:border-l lg:border-t-0">
              <div aria-hidden="true" className="calc-glow pointer-events-none absolute inset-0" />
              <div role="group" aria-label="Periodo" className="relative inline-flex self-start rounded-full border border-rule p-1 text-[var(--text-sm)] font-bold">
                {[
                  [false, "Mensual"],
                  [true, "Anual"],
                ].map(([val, label]) => (
                  <button
                    key={String(label)}
                    type="button"
                    aria-pressed={annual === val}
                    onClick={() => setAnnual(val as boolean)}
                    className={`min-h-10 rounded-full px-5 transition-colors duration-[var(--dur-short)] ${annual === val ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative flex flex-col gap-3" aria-live="polite">
                <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2">
                  {saveM >= 0 ? "Tu ahorro estimado" : "Costo adicional estimado"} {annual ? "anual" : "mensual"}
                </p>
                <p className="figure-num flex items-baseline gap-3 leading-[0.9] text-[length:clamp(3.5rem,9vw,6.5rem)]">
                  <span className="text-[length:var(--text-lg)] font-normal tracking-normal text-ink-2">Bs</span>
                  <span ref={amountRef}>{group(saving)}</span>
                </p>
                <p className="text-ink-2">
                  {gasM > 0 ? `${group(pct)} % ${saveM >= 0 ? "menos" : "más"} en costos de energía` : "Comparación no disponible"}
                </p>
              </div>

              <div className="relative flex flex-col gap-5">
                {[
                  ["Auto a gasolina", gasM, "bg-dim", (gasM / Math.max(v.km, 1))],
                  ["Lynk & Co Z20", elecM, "bg-ink", (elecM / Math.max(v.km, 1))],
                ].map(([label, val, color, perKm]) => (
                  <div key={label as string} className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-4 text-[var(--text-sm)]">
                      <span className={label === "Lynk & Co Z20" ? "font-bold" : "text-ink-2"}>{label as string}</span>
                      <span className="tabular-nums">
                        <b>Bs {group((val as number) * n)}</b>
                        <span className="text-muted"> · {dec(perKm as number)} Bs/km</span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--color-wash-on-dark)]">
                      <div
                        className={`h-full rounded-full ${color as string} transition-[width] duration-700 ease-[var(--ease-out)]`}
                        style={{ width: `${((val as number) / max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <dl className="relative grid grid-cols-2 gap-6 border-t border-rule pt-6">
                <div className="flex flex-col-reverse gap-1">
                  <dt className="min-h-[3em] text-[var(--text-sm)] text-ink-2 sm:min-h-0">{saveM >= 0 ? "Ahorro en 5 años" : "Costo en 5 años"}</dt>
                  <dd className="figure-num text-[length:var(--text-xl)]">
                    <span className="mr-1.5 text-[length:var(--text-sm)] font-normal tracking-normal text-ink-2">Bs</span>
                    {group(saveM * 60)}
                  </dd>
                </div>
                <div className="flex flex-col-reverse gap-1">
                  <dt className="min-h-[3em] text-[var(--text-sm)] text-ink-2 sm:min-h-0">Litros evitados al año</dt>
                  <dd className="figure-num text-[length:var(--text-xl)]">
                    {group(v.eff ? (v.km / v.eff) * 12 : 0)}
                    <span className="ml-1.5 text-[length:var(--text-sm)] font-normal tracking-normal text-ink-2">L</span>
                  </dd>
                </div>
              </dl>

              <div className="relative mt-auto flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link href="/test-drive?modelo=z20" className="btn btn-primary justify-center">Agendar test drive</Link>
                <WhatsAppLink message={msg} source="calculadora" className="btn btn-ghost justify-center">Enviar por WhatsApp</WhatsAppLink>
              </div>
            </div>
          </div>
          <p className="max-w-[90ch] text-[var(--text-xs)] text-muted">
            Estimación ilustrativa de costos de energía. Tarifas editables de referencia, no verificadas en tiempo real. Consumo eléctrico supuesto de {dec(v.cons, 1)} kWh/100 km y pérdidas de carga del {v.loss} %. Los resultados reales varían según el uso, la tarifa, el vehículo y las condiciones de carga. No incluye adquisición ni mantenimiento.
          </p>
        </div>

        {/* Respaldo */}
        <div className="flex flex-col gap-12">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
            <h3 className="max-w-[18ch] text-[length:var(--text-3xl)]">Tu tranquilidad. Nuestro compromiso.</h3>
            <p className="max-w-[46ch] text-ink-2">Con el respaldo de General Automotors, estamos contigo mucho después de la entrega de tu vehículo.</p>
          </div>
          <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
            {[
              [icons.shield, "5 años", "Garantía o 125.000 km"],
              [icons.plug, "Carga en casa", "Instalación gratuita del cargador"],
              [icons.pin, "Respaldo nacional", "Servicio técnico especializado"],
            ].map(([d, title, body]) => (
              <li key={title} className="flex flex-col gap-4 border-t border-rule pt-6">
                <span className="text-ink-2"><Icon d={d} /></span>
                <p className="text-[length:var(--text-xl)] font-bold leading-[1.05] tracking-[-0.025em]">{title}</p>
                <p className="text-ink-2">{body}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-4 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-bold">Santa Cruz · Cochabamba · La Paz · El Alto</p>
            <Link href="/showrooms?tipo=servicio" className="link-underline inline-flex min-h-11 items-center gap-1.5 self-start text-[var(--text-sm)] font-bold sm:self-auto">
              Ver centros de servicio <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="text-[var(--text-xs)] text-muted">Garantía e instalación sujetas a condiciones. Confirmar cobertura y disponibilidad.</p>
        </div>
      </div>
    </section>
  );
}
