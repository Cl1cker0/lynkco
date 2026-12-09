import { credencialesBuzon, fail, HttpError, requireUser } from "@/lib/crm/server";
import { move, setFlags } from "@/lib/crm/mail";

export async function POST(req: Request) {
  try {
    const perfil = await requireUser(req);
    const b = await req.json();
    const uids: number[] = (Array.isArray(b.uids) ? b.uids : []).map(Number).filter((n: number) => n > 0).slice(0, 500);
    if (!uids.length) throw new HttpError(400, "Sin mensajes");
    const cred = await credencialesBuzon(perfil, String(b.box || ""));
    const path = String(b.path || "INBOX");
    switch (b.action) {
      case "seen":
      case "unseen":
        await setFlags(cred, path, uids, "seen", b.action === "seen");
        break;
      case "flag":
      case "unflag":
        await setFlags(cred, path, uids, "flagged", b.action === "flag");
        break;
      case "move":
        await move(cred, path, uids, String(b.to || ""));
        break;
      default:
        throw new HttpError(400, "Acción inválida");
    }
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
