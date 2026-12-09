import { NextResponse } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { isBolivianPhone } from "@/lib/validate";
import { fuenteDe } from "@/lib/crm/fuente";
import { notifyNewLead } from "@/lib/crm/notify";

// Recibe las solicitudes de cotización y test drive.
// Cada lead se guarda en Supabase (CRM) y se avisa por correo al equipo; si Supabase falla,
// queda en data/leads.jsonl. Opcional: reenvío por webhook (LEAD_WEBHOOK_URL).
const MAX = 2000;
const clean = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("body");
  } catch {
    return NextResponse.json({ ok: false, error: "json" }, { status: 400 });
  }
  if (JSON.stringify(body).length > MAX * 4) return NextResponse.json({ ok: false }, { status: 413 });

  // Bots: campo trampa lleno o envío en menos de 2 segundos -> se acepta en silencio y se descarta.
  if (clean(body.empresa_web) || Number(body.elapsed) < 2000) return NextResponse.json({ ok: true });

  const tipo = body.tipo === "test_drive" ? "test_drive" : "cotizacion";
  const modelo = body.modelo === "08" ? "08" : body.modelo === "z20" ? "z20" : "";
  const lead = {
    fecha_hora: new Date().toISOString(),
    tipo_consulta: tipo,
    nombre: clean(body.nombre, 120),
    celular: clean(body.celular, 40),
    correo: clean(body.correo, 120),
    modelo,
    version: clean(body.version, 40),
    ciudad: clean(body.ciudad, 60),
    fecha_preferida: clean(body.fecha, 20),
    hora_preferida: clean(body.hora, 60),
    forma_compra: clean(body.forma_compra, 40),
    parte_pago: clean(body.parte_pago, 20),
    comentarios: clean(body.comentarios, MAX),
    consentimiento: body.consentimiento === "si",
    origen: {
      utm_source: clean(body.utm_source),
      utm_medium: clean(body.utm_medium),
      utm_campaign: clean(body.utm_campaign),
      utm_content: clean(body.utm_content),
      gclid: clean(body.gclid),
      fbclid: clean(body.fbclid),
      primer_toque: clean(body.first_touch),
      pagina_entrada: clean(body.landing),
      pagina_envio: clean(body.pagina),
      referrer: clean(body.referrer, 500),
    },
  };

  const CITIES = ["Santa Cruz", "La Paz", "El Alto", "Cochabamba", "Potosí", "Otra ciudad"];
  const VERSIONS: Record<string, string[]> = { z20: ["430-pro", "530-pro"], "08": ["160-max", "230-ultra"] };
  if (lead.version && !VERSIONS[modelo]?.includes(lead.version)) lead.version = "";
  if (!lead.nombre || !isBolivianPhone(lead.celular) || !lead.modelo || !CITIES.includes(lead.ciudad) || !lead.consentimiento) {
    return NextResponse.json({ ok: false, error: "campos" }, { status: 422 });
  }

  // Base del CRM: Supabase propio (solo en el servidor, con la clave de servicio).
  const sbUrl = process.env.SUPABASE_URL;
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let saved = false;
  if (sbUrl && sbKey) {
    try {
      const { fecha_hora: _f, tipo_consulta, ...rest } = lead;
      void _f;
      const fuente = fuenteDe(lead.origen);
      const res = await fetch(`${sbUrl}/rest/v1/leads`, {
        method: "POST",
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}`, "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ ...rest, tipo: tipo_consulta, version: rest.version || null, correo: rest.correo || null, fuente, canal: "web" }),
        signal: AbortSignal.timeout(5000),
      });
      saved = res.ok;
      if (!res.ok) console.error("lead: supabase respondió", res.status, (await res.text()).slice(0, 300));
      else {
        const [row] = await res.json();
        // Aviso por correo sin demorar la respuesta al cliente.
        notifyNewLead(row).catch((e) => console.error("lead: aviso por correo falló", e));
      }
    } catch (e) {
      console.error("lead: supabase no disponible", e);
    }
  }

  // Respaldo en disco (siempre si Supabase falla o no está configurado).
  if (!saved) try {
    const dir = process.env.LEADS_DIR || path.join(process.cwd(), "data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "leads.jsonl"), JSON.stringify(lead) + "\n", "utf8");
  } catch (e) {
    console.error("lead: no se pudo guardar", e);
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) });
    } catch (e) {
      console.error("lead: webhook falló", e);
    }
  }
  console.log(`lead ${lead.tipo_consulta} ${lead.modelo} ${lead.ciudad}`);
  return NextResponse.json({ ok: true });
}
