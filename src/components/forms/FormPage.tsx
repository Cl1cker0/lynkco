import { Suspense } from "react";
import { LeadForm } from "./LeadForm";

// Formulario simple y centrado: título, una línea y los campos justos.
export function FormPage({ kind, eyebrow, title, intro }: { kind: "cotizacion" | "test_drive"; eyebrow?: string; title: string; intro: string }) {
  return (
    <section className="pb-24 pt-[calc(var(--nav-h)+56px)] lg:pb-32">
      <div className="container-site">
        <div className="mx-auto flex max-w-[52rem] flex-col items-center text-center">
          {eyebrow && <p className="text-[var(--text-xs)] font-bold uppercase tracking-[0.24em] text-ink-2">{eyebrow}</p>}
          <h1 className={`${eyebrow ? "mt-5" : ""} text-balance text-[length:var(--text-3xl)]`}>{title}</h1>
          <p className="mt-4 text-[length:var(--text-md)] text-ink-2">{intro}</p>
        </div>
        <div className="mx-auto mt-12 max-w-[52rem] rounded-[var(--radius-card)] border border-rule bg-paper-2 p-6 md:p-10">
          <Suspense fallback={<div className="min-h-[34rem]" aria-hidden="true" />}>
            <LeadForm kind={kind} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
