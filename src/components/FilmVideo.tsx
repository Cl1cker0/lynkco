"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src1080: string;
  src720: string;
  portrait?: string;
  poster: string;
  posterPortrait?: string;
  start?: string; // primer cuadro exacto del video (se ve mientras carga, sin salto)
  startPortrait?: string;
  alt: string;
  className?: string;
  showControl?: boolean;
  priority?: boolean;
  controlClass?: string; // posición del botón de pausa
};

// Video de fondo silencioso: elige la versión según pantalla y datos, se pausa fuera de
// pantalla, respeta "reducir movimiento" (queda el póster) y ofrece un botón de pausa visible.
export function FilmVideo({ src1080, src720, portrait, poster, posterPortrait, start, startPortrait, alt, className = "", showControl = true, priority, controlClass = "bottom-5 left-[var(--gutter)] md:bottom-7" }: Props) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState<string | null>(priority ? "ssr" : null);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);

  useEffect(() => {
    if (priority) {
      // El video ya viene en el HTML: solo se toma la referencia.
      ref.current = holder.current?.querySelector("video") ?? null;
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const isPortrait = window.matchMedia("(max-aspect-ratio: 4/5)").matches;
    const small = window.matchMedia("(max-width: 900px)").matches;
    const id = requestAnimationFrame(() => setSrc(isPortrait && portrait ? portrait : small || conn?.saveData ? src720 : src1080));
    return () => cancelAnimationFrame(id);
  }, [src1080, src720, portrait, priority]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    const onPlay = () => setPaused(false);
    v.addEventListener("play", onPlay);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !userPaused.current) v.play().catch(() => setPaused(true));
        else v.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.pause();
    };
  }, [src]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play();
      setPaused(false);
    } else {
      userPaused.current = true;
      v.pause();
      setPaused(true);
    }
  };

  return (
    <>
    <div className={`overflow-hidden ${className || "relative"}`}>
      <picture>
        {/* Con "reducir movimiento" se ve la foto fija; si no, el primer cuadro exacto del video. */}
        {start && posterPortrait && <source media="(prefers-reduced-motion: reduce) and (max-aspect-ratio: 4/5)" srcSet={posterPortrait} />}
        {start && <source media="(prefers-reduced-motion: reduce)" srcSet={poster} />}
        {(startPortrait || posterPortrait) && <source media="(max-aspect-ratio: 4/5)" srcSet={startPortrait || posterPortrait} />}
        <img src={start || poster} alt={alt} className="absolute inset-0 h-full w-full object-cover" fetchPriority={priority ? "high" : "auto"} />
      </picture>
      {priority && (
        // Video en el HTML inicial: empieza a descargar antes de que cargue el JavaScript.
        // Las fuentes no aplican con "reducir movimiento", así que ahí no se descarga nada.
        <div
          ref={holder}
          className="motion-video absolute inset-0"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `<video class="absolute inset-0 h-full w-full object-cover" muted autoplay loop playsinline preload="auto" aria-hidden="true">${[
              portrait ? `<source media="(prefers-reduced-motion: no-preference) and (max-aspect-ratio: 4/5)" src="${portrait}" type="video/mp4">` : "",
              `<source media="(prefers-reduced-motion: no-preference) and (max-width: 900px)" src="${src720}" type="video/mp4">`,
              `<source media="(prefers-reduced-motion: no-preference)" src="${src1080}" type="video/mp4">`,
            ].join("")}</video>`,
          }}
        />
      )}
      {src && !priority && (
        <video
          ref={ref}
          className="motion-video absolute inset-0 h-full w-full object-cover"
          src={src}
          poster={src === portrait && posterPortrait ? posterPortrait : poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-hidden="true"
          onPlay={() => setPaused(false)}
        />
      )}
    </div>
      {src && showControl && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? "Reproducir video" : "Pausar video"}
          className={`motion-video absolute ${controlClass} z-[10] bg-[var(--color-scrim-strong)] flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-line-on-dark)] text-ink transition-colors duration-[var(--dur-short)] hover:bg-[var(--color-wash-on-dark)]`}
        >
          <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M1 1l10 6-10 6z" /> : <path d="M1 1h3v12H1zM8 1h3v12H8z" />}
          </svg>
        </button>
      )}
    </>
  );
}
