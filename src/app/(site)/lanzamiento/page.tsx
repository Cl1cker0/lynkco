import type { Metadata } from "next";

// Video del evento de lanzamiento. Se abre con el QR que reciben en fábrica:
// launchevent.lynkco.bo (ver proxy.ts) o lynkco.bo/lanzamiento.
export const metadata: Metadata = {
  alternates: { canonical: "/lanzamiento" },
  title: "Evento de lanzamiento",
  description: "Video del evento de lanzamiento de Lynk & Co en Bolivia.",
  robots: { index: false, follow: false },
};

export default function Lanzamiento() {
  return (
    <section className="container-site flex flex-col items-center gap-8 pb-24 pt-[calc(var(--nav-h)+56px)]">
      <h1 className="text-center text-[length:var(--text-3xl)]">Evento de lanzamiento</h1>
      <video
        className="w-full max-w-5xl rounded-md bg-black"
        src="/media/lanzamiento/lanzamiento.mp4"
        poster="/media/lanzamiento/poster.jpg"
        controls
        playsInline
        preload="metadata"
        width={1024}
        height={576}
      />
      <a href="/media/lanzamiento/lanzamiento.mp4" download className="link-underline text-sm text-ink-2">
        Descargar video
      </a>
    </section>
  );
}
