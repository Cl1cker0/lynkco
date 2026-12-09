// Plantillas de correo del concesionario (se completan con el nombre y el modelo del lead).

export type TplCtx = { nombre?: string; modelo?: string; asesor?: string };

const first = (n?: string) => (n || "").trim().split(/\s+/)[0] || "";
const hola = (c: TplCtx) => (first(c.nombre) ? `Hola ${first(c.nombre)},` : "Hola,");
const auto = (c: TplCtx) => (c.modelo ? `el Lynk & Co ${c.modelo}` : "nuestros modelos Lynk & Co");

export const TEMPLATES: { id: string; label: string; subject: (c: TplCtx) => string; html: (c: TplCtx) => string }[] = [
  {
    id: "test-drive",
    label: "Confirmación de test drive",
    subject: (c) => `Confirmación de tu test drive${c.modelo ? ` · Lynk & Co ${c.modelo}` : ""}`,
    html: (c) =>
      `<p>${hola(c)}</p><p>Gracias por agendar tu test drive con ${auto(c)}. Te confirmamos la cita para el <b>[día]</b> a las <b>[hora]</b> en <b>[showroom / dirección]</b>.</p><p>Te pedimos llevar tu licencia de conducir vigente. La prueba dura aproximadamente 30 minutos y un asesor te acompañará para resolver todas tus dudas.</p><p>Si necesitas cambiar el horario, solo responde a este correo.</p><p>¡Te esperamos!</p>`,
  },
  {
    id: "cotizacion",
    label: "Envío de cotización",
    subject: (c) => `Tu cotización${c.modelo ? ` · Lynk & Co ${c.modelo}` : ""}`,
    html: (c) =>
      `<p>${hola(c)}</p><p>Gracias por tu interés en ${auto(c)}. Adjuntamos la cotización con el detalle de la versión, el precio y las opciones de pago.</p><p>Si deseas, podemos coordinar un test drive para que conozcas el vehículo en persona, o revisar alternativas de financiamiento y parte de pago.</p><p>Quedo atento a tus comentarios.</p>`,
  },
  {
    id: "seguimiento",
    label: "Seguimiento",
    subject: (c) => `Seguimiento a tu consulta${c.modelo ? ` · Lynk & Co ${c.modelo}` : ""}`,
    html: (c) =>
      `<p>${hola(c)}</p><p>Te escribo para dar seguimiento a tu consulta sobre ${auto(c)}. ¿Pudiste revisar la información que te enviamos?</p><p>Si tienes alguna pregunta sobre versiones, equipamiento, financiamiento o tiempos de entrega, con gusto te ayudo. También podemos agendar una visita al showroom en el horario que te quede mejor.</p>`,
  },
  {
    id: "visita",
    label: "Agradecimiento por la visita",
    subject: () => "Gracias por visitarnos",
    html: (c) =>
      `<p>${hola(c)}</p><p>Muchas gracias por visitarnos y por tu tiempo${c.modelo ? ` conociendo el Lynk & Co ${c.modelo}` : ""}. Fue un gusto atenderte.</p><p>Quedo a tu disposición para cualquier consulta adicional, una nueva prueba de manejo o una propuesta a tu medida.</p>`,
  },
];

export function signatureHtml(nombre: string, firma?: string | null) {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const body = firma?.trim() ? esc(firma.trim()).replace(/\n/g, "<br>") : `${esc(nombre)}<br>Lynk &amp; Co Bolivia`;
  return `<div data-firma="1" style="margin-top:18px;color:#5b6460">--<br>${body}</div>`;
}
