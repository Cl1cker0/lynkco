"use client";
import { FORMA_COMPRA, canalLabel, codigoLead, estadoInfo, modeloLabel, tipoLabel, versionLabel, type Lead, type Perfil } from "@/lib/crm/constants";

// Exporta leads a Excel (.xlsx) con encabezado de marca, filtros y columnas ajustadas.
export async function exportLeads(leads: Lead[], equipo: Perfil[], name = "leads") {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "CRM Lynk & Co Bolivia";
  wb.created = new Date();
  const ws = wb.addWorksheet("Leads", { views: [{ state: "frozen", ySplit: 1 }] });
  const who = (id: string | null) => equipo.find((p) => p.id === id)?.nombre ?? "";
  const lp = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d).toLocaleString("es-BO", { timeZone: "America/La_Paz", ...o });
  ws.columns = [
    { header: "Código", key: "codigo", width: 10 },
    { header: "Fecha", key: "fecha", width: 12 },
    { header: "Hora", key: "hora", width: 8 },
    { header: "Tipo", key: "tipo", width: 13 },
    { header: "Estado", key: "estado", width: 15 },
    { header: "Cliente", key: "nombre", width: 28 },
    { header: "Celular", key: "celular", width: 14 },
    { header: "Correo", key: "correo", width: 30 },
    { header: "Modelo", key: "modelo", width: 9 },
    { header: "Versión", key: "version", width: 12 },
    { header: "Ciudad", key: "ciudad", width: 13 },
    { header: "Fecha preferida", key: "fp", width: 15 },
    { header: "Hora preferida", key: "hp", width: 16 },
    { header: "Forma de compra", key: "compra", width: 17 },
    { header: "Comentarios", key: "comentarios", width: 40 },
    { header: "Asesor", key: "asesor", width: 22 },
    { header: "Fuente", key: "fuente", width: 22 },
    { header: "Canal", key: "canal", width: 12 },
    { header: "utm_source", key: "us", width: 14 },
    { header: "utm_medium", key: "um", width: 12 },
    { header: "utm_campaign", key: "uc", width: 20 },
    { header: "utm_content", key: "uco", width: 16 },
    { header: "gclid", key: "gclid", width: 14 },
    { header: "fbclid", key: "fbclid", width: 14 },
    { header: "Página de entrada", key: "landing", width: 18 },
    { header: "Referrer", key: "ref", width: 28 },
    { header: "Último contacto", key: "uc2", width: 18 },
    { header: "Motivo de pérdida", key: "motivo", width: 18 },
  ];
  for (const l of leads) {
    const o = l.origen || {};
    ws.addRow({
      codigo: codigoLead(l.codigo),
      fecha: lp(l.created_at, { year: "numeric", month: "2-digit", day: "2-digit" }),
      hora: lp(l.created_at, { hour: "2-digit", minute: "2-digit", hour12: false }),
      tipo: tipoLabel(l.tipo),
      estado: estadoInfo(l.estado).label,
      nombre: l.nombre,
      celular: l.celular || "",
      correo: l.correo || "",
      modelo: l.modelo ? modeloLabel(l.modelo) : "",
      version: l.version ? versionLabel(l.modelo, l.version) : "",
      ciudad: l.ciudad || "",
      fp: l.fecha_preferida || "",
      hp: l.hora_preferida || "",
      compra: l.forma_compra ? FORMA_COMPRA[l.forma_compra] ?? l.forma_compra : "",
      comentarios: l.comentarios || "",
      asesor: who(l.asignado_a),
      fuente: l.fuente,
      canal: canalLabel(l.canal),
      us: o.utm_source || "",
      um: o.utm_medium || "",
      uc: o.utm_campaign || "",
      uco: o.utm_content || "",
      gclid: o.gclid || "",
      fbclid: o.fbclid || "",
      landing: o.pagina_entrada || "",
      ref: o.referrer || "",
      uc2: l.ultimo_contacto ? lp(l.ultimo_contacto, { dateStyle: "short", timeStyle: "short" }) : "",
      motivo: l.motivo_perdida || "",
    });
  }
  const head = ws.getRow(1);
  head.height = 24;
  head.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" }, name: "Calibri", size: 11 };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1B1D1C" } };
    c.alignment = { vertical: "middle" };
    c.border = { bottom: { style: "medium", color: { argb: "FF13F8C7" } } };
  });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columns.length } };
  ws.eachRow((r, i) => {
    if (i > 1) r.alignment = { vertical: "top", wrapText: false };
  });
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name}-lynkco-${new Date().toLocaleDateString("sv-SE", { timeZone: "America/La_Paz" })}.xlsx`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}
