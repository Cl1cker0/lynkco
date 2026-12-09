import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/privacidad" },
  title: "Política de privacidad",
  description: "Cómo usa General Automotors los datos que dejas en el sitio de Lynk & Co Bolivia.",
  robots: { index: false },
};

// Texto base para revisión legal de General Automotors.
export default function Page() {
  return (
    <article className="container-site max-w-[72ch] pb-24 pt-[calc(var(--nav-h)+56px)] [&_h2]:mt-10 [&_h2]:text-[length:var(--text-lg)] [&_p]:mt-4 [&_p]:text-ink-2 [&_p]:leading-[1.7]">
      <h1 className="text-[length:var(--text-3xl)]">Política de privacidad</h1>
      <p>Este sitio es operado por General Automotors, representante oficial de Lynk & Co en Bolivia.</p>
      <h2>Qué datos pedimos</h2>
      <p>En los formularios de cotización y test drive pedimos tu nombre, celular, ciudad y el modelo que te interesa. El correo, la fecha preferida y los comentarios son opcionales.</p>
      <h2>Para qué los usamos</h2>
      <p>Solo para responder tu solicitud: enviarte una cotización, coordinar tu test drive y contactarte por WhatsApp, teléfono o correo sobre esa consulta.</p>
      <h2>Cookies y medición</h2>
      <p>Si aceptas las cookies, usamos Google Analytics y Meta Pixel para medir visitas y mejorar nuestros anuncios. Si no las aceptas, el sitio funciona igual.</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedir que corrijamos o borremos tus datos escribiéndonos a <a className="link-underline" href="mailto:contacto@lynkco.bo">contacto@lynkco.bo</a>, por WhatsApp o en cualquiera de nuestros showrooms.</p>
    </article>
  );
}
