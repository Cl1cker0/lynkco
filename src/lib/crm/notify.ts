import "server-only";
import { sendSystem } from "./mail";
import { codigoLead, modeloLabel, tipoLabel, versionLabel } from "./constants";

// Correo inmediato al equipo cuando entra un lead nuevo.
type L = {
  id: string;
  codigo: number;
  tipo: string;
  nombre: string;
  celular?: string | null;
  correo?: string | null;
  modelo?: string | null;
  version?: string | null;
  ciudad?: string | null;
  fecha_preferida?: string | null;
  hora_preferida?: string | null;
  comentarios?: string | null;
  fuente: string;
  created_at?: string;
};

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function notifyNewLead(lead: L) {
  const to = (process.env.LEAD_NOTIFY_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!to.length) return;
  const crm = process.env.CRM_URL || "https://crm.lynkco.bo";
  const code = codigoLead(lead.codigo);
  const tipo = tipoLabel(lead.tipo);
  const modelo = lead.modelo ? `Lynk & Co ${modeloLabel(lead.modelo)}${lead.version ? " · " + versionLabel(lead.modelo, lead.version) : ""}` : "—";
  const fecha = new Date(lead.created_at || Date.now()).toLocaleString("es-BO", { timeZone: "America/La_Paz", dateStyle: "long", timeStyle: "short" });
  const wa = lead.celular ? `https://wa.me/591${lead.celular.replace(/\D/g, "").replace(/^591/, "")}` : "";
  const rows: [string, string][] = [
    ["Cliente", lead.nombre],
    ["Celular", lead.celular || "—"],
    ["Correo", lead.correo || "—"],
    ["Modelo", modelo],
    ["Ciudad", lead.ciudad || "—"],
    ...(lead.tipo === "test_drive" && (lead.fecha_preferida || lead.hora_preferida)
      ? ([["Fecha preferida", [lead.fecha_preferida, lead.hora_preferida].filter(Boolean).join(" · ")]] as [string, string][])
      : []),
    ["Fuente", lead.fuente],
    ["Recibido", fecha],
  ];
  const link = `${crm}/leads?lead=${lead.id}`;
  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:0;background:#f1f3f2">
<div style="display:none;max-height:0;overflow:hidden">${esc(tipo)} · ${esc(lead.nombre)} · ${esc(modelo)} · ${esc(lead.ciudad || "")}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f2;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;font-family:'Albert Sans',Helvetica,Arial,sans-serif">
<tr><td style="background:#1b1d1c;padding:28px 32px">
<div style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#13f8c7">Nuevo lead · ${esc(code)}</div>
<div style="margin-top:10px;font-size:26px;line-height:1.2;color:#f3f5f4;font-weight:700">${esc(tipo)}: ${esc(lead.nombre)}</div>
<div style="margin-top:6px;font-size:15px;color:#b9c0bd">${esc(modelo)}${lead.ciudad ? " · " + esc(lead.ciudad) : ""}</div>
</td></tr>
<tr><td style="padding:8px 32px 4px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;color:#1d2220">
${rows.map(([k, v]) => `<tr><td style="padding:12px 0;border-bottom:1px solid #e6eae8;color:#68716d;width:38%">${esc(k)}</td><td style="padding:12px 0;border-bottom:1px solid #e6eae8;font-weight:700">${esc(v)}</td></tr>`).join("")}
</table>
${lead.comentarios ? `<div style="margin-top:18px;padding:14px 16px;background:#f5f7f6;border-radius:10px;font-size:14px;line-height:1.55;color:#38403c">${esc(lead.comentarios)}</div>` : ""}
</td></tr>
<tr><td style="padding:24px 32px 32px">
<a href="${link}" style="display:inline-block;background:#13f8c7;color:#0b2a22;text-decoration:none;font-weight:700;font-size:15px;padding:14px 26px;border-radius:999px">Abrir en el CRM</a>
${wa ? `<a href="${wa}" style="display:inline-block;margin-left:8px;color:#1d2220;text-decoration:none;font-weight:700;font-size:15px;padding:13px 22px;border-radius:999px;border:1px solid #cfd6d3">WhatsApp</a>` : ""}
</td></tr>
</table>
<div style="margin-top:16px;font-size:12px;color:#8a938f;font-family:Helvetica,Arial,sans-serif">Lynk &amp; Co Bolivia · CRM</div>
</td></tr></table></body></html>`;
  const text = [`Nuevo lead ${code} — ${tipo}`, "", ...rows.map(([k, v]) => `${k}: ${v}`), lead.comentarios ? `\nComentarios: ${lead.comentarios}` : "", "", `Abrir en el CRM: ${link}`].join("\n");
  await sendSystem(to, `Nuevo lead: ${tipo} · ${lead.nombre} · ${modeloLabel(lead.modelo)}`, html, text, lead.correo || undefined);
}
