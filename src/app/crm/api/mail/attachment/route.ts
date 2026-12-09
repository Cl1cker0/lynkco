import { credencialesBuzon, fail, HttpError, requireUser } from "@/lib/crm/server";
import { attachment } from "@/lib/crm/mail";

export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    const q = new URL(req.url).searchParams;
    const uid = Number(q.get("uid"));
    const i = Number(q.get("i"));
    if (!uid || !Number.isInteger(i)) throw new HttpError(400, "Adjunto inválido");
    const cred = await credencialesBuzon(perfil, q.get("box") || "");
    const a = await attachment(cred, q.get("path") || "INBOX", uid, i);
    return new Response(new Uint8Array(a.content), {
      headers: {
        "Content-Type": a.contentType,
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(a.filename)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return fail(e);
  }
}
