import type { Metadata } from "next";

// Video del evento de lanzamiento. Se abre con el QR que reciben en fábrica:
// launchevent.lynkco.bo (ver proxy.ts) o lynkco.bo/lanzamiento.
export const metadata: Metadata = {
  title: "Evento de lanzamiento | Lynk & Co Bolivia",
  description: "Video del evento de lanzamiento de Lynk & Co en Bolivia.",
  robots: { index: false, follow: false },
};

export default function Lanzamiento() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 bg-black px-4 py-10">
      <img src="/media/brand/lynkco-logo-white.svg" alt="Lynk & Co" className="h-6 w-auto" />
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
      <a href="/media/lanzamiento/lanzamiento.mp4" download className="text-sm text-white/60 underline underline-offset-4">
        Descargar video
      </a>
    </main>
  );
}
