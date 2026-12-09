"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { modelList } from "@/content/models";
import { whatsappHref } from "@/content/site";
import { readAttribution, track } from "@/lib/track";
import { isBolivianPhone } from "@/lib/validate";

type Kind = "cotizacion" | "test_drive";
const CITIES = ["Santa Cruz", "La Paz", "El Alto", "Cochabamba", "Potosí", "Otra ciudad"];

const field = "w-full min-h-12 rounded-[10px] border border-field-edge bg-paper px-4 text-[1rem] text-ink placeholder:text-muted transition-colors duration-[var(--dur-short)] hover:border-ink-2";
const label = "flex flex-col gap-2 text-[var(--text-sm)]";

function Req() {
  return (
    <>
      <span aria-hidden="true" className="text-muted"> *</span>
      <span className="sr-only"> (obligatorio)</span>
    </>
  );
}

export function LeadForm({ kind }: { kind: Kind }) {
  const params = useSearchParams();
  const initialModel = params.get("modelo") === "08" ? "08" : params.get("modelo") === "z20" ? "z20" : "";
  const [model, setModel] = useState<string>(initialModel);
  const [version, setVersion] = useState<string>(() => {
    const v = params.get("version") ?? "";
    return modelList.find((m) => m.slug === initialModel)?.versions.some((x) => x.id === v) ? v : "";
  });
  const doneRef = useRef<HTMLDivElement>(null);
  // Si se llega otra vez con otros parámetros (navegación del cliente), se vuelve a preseleccionar.
  const paramKey = params.toString();
  const [prevKey, setPrevKey] = useState(paramKey);
  if (prevKey !== paramKey) {
    setPrevKey(paramKey);
    const m = params.get("modelo") === "08" ? "08" : params.get("modelo") === "z20" ? "z20" : "";
    const v = params.get("version") ?? "";
    setModel(m);
    setVersion(modelList.find((x) => x.slug === m)?.versions.some((x) => x.id === v) ? v : "");
  }
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
    // Sin fechas pasadas en el selector (se fija en el cliente para no desalinear la hidratación).
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    formRef.current?.querySelector<HTMLInputElement>('input[name="fecha"]')?.setAttribute("min", iso);
  }, []);

  const versions = useMemo(() => modelList.find((m) => m.slug === model)?.versions ?? [], [model]);
  const modelName = modelList.find((m) => m.slug === model)?.name;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const errs: Record<string, string> = {};
    if (!data.nombre?.trim()) errs.nombre = "Escribe tu nombre completo.";
    if (!isBolivianPhone(data.celular ?? "")) errs.celular = "Escribe un celular válido, por ejemplo 70012345.";
    if (!data.modelo) errs.modelo = "Elige el Z20 o el 08.";
    if (!data.ciudad) errs.ciudad = "Elige tu ciudad.";
    if (data.correo && !/^\S+@\S+\.\S+$/.test(data.correo)) errs.correo = "Revisa el correo o déjalo vacío.";
    if (!data.consentimiento) errs.consentimiento = "Necesitamos tu autorización para contactarte.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = form.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, tipo: kind, elapsed: Date.now() - started.current, pagina: window.location.pathname, ...readAttribution() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
      requestAnimationFrame(() => {
        const box = doneRef.current;
        if (!box) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        box.focus({ preventScroll: true });
      });
      track(kind === "cotizacion" ? "quote_submit" : "test_drive_submit", { model: data.modelo, version: data.version || "", city: data.ciudad });
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    const msg =
      kind === "cotizacion"
        ? `Hola, acabo de pedir una cotización del ${modelName ?? "Lynk & Co"} en la web.`
        : `Hola, acabo de pedir un test drive del ${modelName ?? "Lynk & Co"} en la web.`;
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="flex scroll-mt-[calc(var(--nav-h)+24px)] flex-col gap-5 rounded-[var(--radius-card)] border border-rule bg-paper-2 p-8">
        <h2 className="text-[length:var(--text-xl)]">{kind === "cotizacion" ? "Recibimos tu solicitud de cotización" : "Recibimos tu solicitud de test drive"}</h2>
        <p className="text-ink-2">
          {kind === "cotizacion"
            ? "Un asesor de General Automotors te escribirá por WhatsApp o te llamará en horario de atención."
            : "Te escribiremos para confirmar la fecha, la hora y el showroom. La cita queda sujeta a confirmación."}
        </p>
        <a
          href={whatsappHref(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost self-start"
          onClick={() => track("whatsapp_click", { location: "confirmacion", type: kind })}
        >
          Escribir ahora por WhatsApp
        </a>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <span id={`${k}-error`} className="text-[length:var(--text-sm)] text-error">
        {errors[k]}
      </span>
    ) : null;
  const aria = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2">
        <label className={label}>
          <span>Nombre completo<Req /></span>
          <input name="nombre" autoComplete="name" placeholder="Nombre y apellido" className={field} {...aria("nombre")} />
          {err("nombre")}
        </label>
        <label className={label}>
          <span>Celular o WhatsApp<Req /></span>
          <input name="celular" type="tel" inputMode="tel" autoComplete="tel" placeholder="+591" className={field} {...aria("celular")} />
          {err("celular")}
        </label>
        <label className={label}>
          <span>Modelo<Req /></span>
          <span className="relative">
            <select name="modelo" value={model} onChange={(e) => setModel(e.target.value)} className={`${field} appearance-none pr-11`} {...aria("modelo")}>
              <option value="">Elige tu modelo</option>
              <option value="z20">Lynk & Co Z20</option>
              <option value="08">Lynk & Co 08</option>
            </select>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-2"><path d="M2.5 5l4.5 4.5L11.5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </span>
          {err("modelo")}
        </label>
        <label className={label}>
          <span>Ciudad<Req /></span>
          <span className="relative">
            <select name="ciudad" defaultValue="" className={`${field} appearance-none pr-11`} {...aria("ciudad")}>
              <option value="">Elige tu ciudad</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-2"><path d="M2.5 5l4.5 4.5L11.5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </span>
          {err("ciudad")}
        </label>
        <label className={`${label} md:col-span-2`}>
          <span>Correo electrónico <span className="text-muted">(opcional)</span></span>
          <input name="correo" type="email" autoComplete="email" placeholder="Tu correo electrónico" className={field} {...aria("correo")} />
          {err("correo")}
        </label>
      </div>

      {/* La versión elegida en la página del modelo viaja oculta. */}
      {version && versions.some((v) => v.id === version) ? <input type="hidden" name="version" value={version} /> : null}

      {/* Campo trampa para bots: queda oculto para personas */}
      <div aria-hidden="true" className="absolute left-[-10000px] h-px w-px overflow-hidden">
        <label>
          No completar
          <input name="empresa_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-3 text-[var(--text-sm)] text-ink-2">
        <input name="consentimiento" type="checkbox" value="si" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-accent)]" {...aria("consentimiento")} />
        <span>
          Autorizo el uso de mis datos para gestionar esta solicitud, según la{" "}
          <a href="/privacidad" className="link-underline text-ink">política de privacidad</a>.
        </span>
      </label>
      {err("consentimiento")}

      {status === "error" && (
        <p role="alert" className="text-error">
          No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo, o escríbenos por WhatsApp.
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
        {status === "sending" ? "Enviando…" : kind === "cotizacion" ? "Solicitar mi cotización" : "Solicitar mi test drive"}
      </button>
      <p className="text-center text-[var(--text-sm)] text-ink-2">
        {kind === "cotizacion"
          ? "Un asesor se pondrá en contacto contigo para enviarte tu cotización personalizada."
          : "Nuestro equipo se pondrá en contacto contigo para coordinar tu test drive."}
      </p>
    </form>
  );
}
