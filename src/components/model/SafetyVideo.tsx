"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";

type Props = { src: string; poster: string; title: string; duration: string; model: string };

const fmt = (t: number) => {
  if (!Number.isFinite(t)) return "0:00";
  const s = Math.floor(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const icon = {
  play: <path d="M7 4.5v15l12.5-7.5z" />,
  pause: <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />,
  sound: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  muted: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
  full: <path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />,
};

function Icon({ d }: { d: React.ReactNode }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {d}
    </svg>
  );
}

const ctrl =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors duration-[var(--dur-short)] hover:bg-ink/10";

// Película de las pruebas Euro NCAP con reproductor propio (sin los controles del navegador).
// El video se descarga solo al pulsar reproducir.
export function SafetyVideo({ src, poster, title, duration, model }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [ui, setUi] = useState(true);

  const poke = () => {
    setUi(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setUi(false), 2500);
  };
  useEffect(() => () => clearTimeout(hideTimer.current), []);

  // Al salir de la página (Next conserva la ruta anterior oculta), el video se detiene.
  useEffect(() => {
    const v = video.current;
    return () => {
      v?.pause();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [started]);

  const start = () => {
    setStarted(true);
    track("video_play", { video: "euro_ncap", model });
    requestAnimationFrame(() => video.current?.play());
    poke();
  };
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
    poke();
  };
  const seekTo = (ratio: number) => {
    const v = video.current;
    if (!v || !length) return;
    v.currentTime = Math.min(Math.max(ratio, 0), 1) * length;
    setTime(v.currentTime);
  };
  const seekFromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    seekTo((e.clientX - r.left) / r.width);
  };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrap.current?.requestFullscreen?.();
  };

  const showUi = !playing || ui;
  const pct = length ? (time / length) * 100 : 0;

  return (
    <div
      ref={wrap}
      onPointerMove={started ? poke : undefined}
      className={`relative aspect-video overflow-hidden rounded-[var(--radius-media)] bg-black ${started && !showUi ? "cursor-none" : ""}`}
    >
      {started && (
        <video
          ref={video}
          src={src}
          poster={poster}
          playsInline
          preload="metadata"
          muted={muted}
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setUi(true);
          }}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}

      {!started ? (
        <button type="button" onClick={start} aria-label={`Reproducir video: ${title}, ${duration}`} className="group absolute inset-0 block h-full w-full text-left">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt=""
            loading="lazy"
            width={1600}
            height={900}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[var(--dur-long)] ease-[var(--ease-out)] group-hover:scale-[1.03]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-scrim-strong)_0%,transparent_65%)]" />
          <span aria-hidden="true" className="absolute inset-x-5 bottom-5 flex items-center gap-4 md:inset-x-7 md:bottom-7 md:gap-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-ink/50 text-ink backdrop-blur-md transition-colors duration-[var(--dur-short)] group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:h-16 md:w-16">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="translate-x-px">{icon.play}</svg>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="hidden text-[var(--text-xs)] font-bold uppercase tracking-[0.2em] text-ink-2 sm:block">Euro NCAP 2025</span>
              <span className="text-[var(--text-sm)] font-bold text-ink sm:text-[length:var(--text-md)]">{title}</span>
            </span>
            <span className="ml-auto hidden text-[var(--text-sm)] tabular-nums text-ink-2 sm:block">{duration}</span>
          </span>
        </button>
      ) : (
        <div
          className={`absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-[linear-gradient(to_top,var(--color-scrim-strong)_0%,transparent_100%)] px-3 pb-2 pt-12 transition-opacity duration-[var(--dur-long)] md:px-5 md:pb-3 ${
            showUi ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <div
            role="slider"
            tabIndex={0}
            aria-label="Progreso del video"
            aria-valuemin={0}
            aria-valuemax={Math.round(length)}
            aria-valuenow={Math.round(time)}
            aria-valuetext={`${fmt(time)} de ${fmt(length)}`}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              seekFromPointer(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) seekFromPointer(e);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") seekTo((time + 5) / length);
              else if (e.key === "ArrowLeft") seekTo((time - 5) / length);
              else return;
              e.preventDefault();
            }}
            className="group/bar relative mx-2 flex h-5 cursor-pointer items-center"
          >
            <span className="absolute inset-x-0 h-[2px] rounded-full bg-ink/25" />
            <span className="absolute left-0 h-[2px] rounded-full bg-ink" style={{ width: `${pct}%` }} />
            <span
              className="absolute h-3 w-3 -translate-x-1/2 rounded-full bg-ink opacity-0 transition-opacity duration-[var(--dur-short)] group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100"
              style={{ left: `${pct}%` }}
            />
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={toggle} aria-label={playing ? "Pausar" : "Reproducir"} className={ctrl}>
              <Icon d={playing ? icon.pause : icon.play} />
            </button>
            <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Activar sonido" : "Silenciar"} className={ctrl}>
              <Icon d={muted ? icon.muted : icon.sound} />
            </button>
            <span className="ml-2 text-[var(--text-xs)] tabular-nums text-ink-2 sm:text-[var(--text-sm)]">
              {fmt(time)} <span className="text-muted">/ {fmt(length)}</span>
            </span>
            <span className="ml-4 hidden truncate text-[var(--text-sm)] text-ink-2 md:block">{title}</span>
            <button type="button" onClick={fullscreen} aria-label="Pantalla completa" className={`${ctrl} ml-auto`}>
              <Icon d={icon.full} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
