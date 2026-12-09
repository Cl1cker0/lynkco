import { credencialesBuzon, fail, HttpError, requireUser, sb } from "@/lib/crm/server";
import { send } from "@/lib/crm/mail";

const MAX_TOTAL = 20 * 1024 * 1024;
const list = (v: FormDataEntryValue | null) =>
  String(v || "")
    .split(/[,;]+/)
    .map((s) => s.trim())
    .filter((s) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s))
    .slice(0, 50);

export async function POST(req: Request) {
  try {
    const perfil = await requireUser(req);
    const f = await req.formData();
    const cred = await credencialesBuzon(perfil, String(f.get("box") || ""));
    const to = list(f.get("to"));
    if (!to.length) throw new HttpError(400, "Agrega al menos un destinatario válido");
    const files = f.getAll("files").filter((x): x is File => typeof x === "object" && "arrayBuffer" in x);
    const total = files.reduce((n, x) => n + x.size, 0);
    if (total > MAX_TOTAL) throw new HttpError(413, "Los adjuntos superan 20 MB");
    const attachments = await Promise.all(
      files.map(async (x) => ({ filename: x.name, contentType: x.type || "application/octet-stream", content: Buffer.from(await x.arrayBuffer()) })),
    );
    const references = String(f.get("references") || "").split(/\s+/).filter(Boolean);
    await send(cred, {
      to,
      cc: list(f.get("cc")),
      bcc: list(f.get("bcc")),
      subject: String(f.get("subject") || "").slice(0, 300) || "(sin asunto)",
      html: String(f.get("html") || ""),
      text: String(f.get("text") || ""),
      inReplyTo: String(f.get("inReplyTo") || "") || undefined,
      references: references.length ? references : undefined,
      attachments,
      replyUid: Number(f.get("replyUid")) || undefined,
      replyPath: String(f.get("replyPath") || "") || undefined,
    });
    const leadId = String(f.get("leadId") || "");
    if (/^[0-9a-f-]{36}$/.test(leadId)) {
      await sb("lead_eventos", {
        method: "POST",
        body: JSON.stringify({ lead_id: leadId, autor: perfil.id, tipo: "correo", texto: String(f.get("subject") || ""), datos: { para: to, desde: cred.user } }),
      }).catch((e) => console.error("crm: evento de correo", e));
    }
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
