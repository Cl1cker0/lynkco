"use client";

import { useEffect } from "react";

// La dirección nunca muestra "#...": si llega con uno, baja a esa sección y lo borra.
export function NoHash() {
  useEffect(() => {
    const clean = () => {
      const { hash, pathname, search } = window.location;
      if (!hash) return;
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      history.replaceState(history.state, "", pathname + search);
      if (el) window.setTimeout(() => el.scrollIntoView({ block: "start" }), 100);
    };
    clean();
    window.addEventListener("hashchange", clean);
    return () => window.removeEventListener("hashchange", clean);
  }, []);
  return null;
}

// "Saltar al contenido" para teclado, sin enlace con "#".
export function SkipLink() {
  return (
    <button
      type="button"
      onClick={() => {
        const main = document.getElementById("contenido");
        if (!main) return;
        main.setAttribute("tabindex", "-1");
        main.focus();
        main.scrollIntoView({ block: "start" });
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[500] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
    >
      Saltar al contenido
    </button>
  );
}
