"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cities, locations, pillars } from "@/content/site";

// Todo lo que va debajo de los modelos en la portada: contenido real, maquetación a medias.
export function WipHomeRest() {
  return (
    <div style={{ fontFamily: "Times New Roman, serif" }}>
      {/* Pilares: videos sueltos, sin layout */}
      <section style={{ padding: "40px 6px" }}>
        <h2 style={{ fontSize: 32, margin: "0 0 10px" }}>Lo extraordinario ha llegado.</h2>
        <video src={pillars[0].video} poster={pillars[0].poster} controls muted playsInline style={{ width: "100%", maxHeight: 520, background: "#000" }} />
        <p style={{ fontSize: 15 }}>{pillars[0].line}</p>
        <div style={{ display: "flex", gap: 0, alignItems: "flex-start" }}>
          {pillars.slice(1, 3).map((p, i) => (
            <div key={p.id} style={{ width: i === 0 ? "62%" : "48%", marginTop: i * 60 }}>
              <video src={p.video} poster={p.poster} controls muted playsInline style={{ width: "100%" }} />
              <h3 style={{ fontSize: 22, margin: "4px 0" }}>{p.title}</h3>
              <p style={{ fontSize: 14 }}>{p.line}</p>
            </div>
          ))}
        </div>
        <h3 style={{ fontSize: 22, margin: "30px 0 4px" }}>{pillars[3].title}</h3>
        <img src={pillars[3].poster} alt="" style={{ width: 340 }} />
        <h3 style={{ fontSize: 22, margin: "18px 0 4px" }}>{pillars[4].title}</h3>
        <p style={{ fontSize: 14 }}>{pillars[4].line}</p>
      </section>

      {/* Garantía: sello sin escalar, texto sin estilos */}
      <section style={{ padding: "20px 6px", background: "#f2f2f2", color: "#111" }}>
        <img src="/media/brand/garantia-5-anos-negro.webp" alt="" style={{ float: "left", marginRight: 12 }} />
        <h2 style={{ fontSize: 40, margin: 0 }}>5 años</h2>
        <p>de garantía</p>
        <p>Instalación del cargador en casa, sin costo</p>
        <a href="/showrooms?tipo=servicio">Ver servicio técnico</a>
      </section>

      {/* Respaldo nacional: lista cruda */}
      <section style={{ padding: "30px 6px", clear: "both" }}>
        <h2 style={{ fontSize: 26 }}>Respaldo nacional. Siempre cerca de ti.</h2>
        {cities.map((c) => (
          <div key={c}>
            <b>{c}</b>
            <ul>
              {locations
                .filter((l) => l.city === c)
                .map((l) => (
                  <li key={l.id}>
                    {l.name} {l.address ? `- ${l.address}` : ""} {l.soon ? `(${l.soon})` : ""}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Cierre: botones nativos */}
      <section style={{ padding: "20px 6px 40px" }}>
        <p style={{ fontSize: 20 }}>Maneja un Lynk & Co en tu ciudad</p>
        <button type="button">Agendar test drive</button> <button type="button">WhatsApp</button>
      </section>
    </div>
  );
}

const titles: Record<string, string> = {
  "/z20": "Lynk & Co Z20",
  "/08": "Lynk & Co 08",
  "/test-drive": "Test Drive",
  "/showrooms": "Showrooms y Servicio",
  "/cotizar": "Cotizar",
  "/privacidad": "Privacidad",
};

function WipPage({ path }: { path: string }) {
  return (
    <section style={{ padding: "120px 6px 200px", fontFamily: "Times New Roman, serif" }}>
      <h1 style={{ fontSize: 36 }}>{titles[path] ?? "Página"}</h1>
      <p>...</p>
      <Link href="/" style={{ color: "#4ea1ff" }}>inicio</Link>
    </section>
  );
}

// Portada y páginas de modelos avanzadas; las demás son solo un esqueleto.
const done = ["/", "/z20", "/08"];
export function WipGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return done.includes(path) ? <>{children}</> : <WipPage path={path} />;
}
