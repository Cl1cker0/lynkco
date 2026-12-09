import { credencialesBuzon, fail, HttpError, requireUser } from "@/lib/crm/server";
import { message } from "@/lib/crm/mail";

export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    const q = new URL(req.url).searchParams;
    const uid = Number(q.get("uid"));
    if (!uid) throw new HttpError(400, "Mensaje inválido");
    const cred = await credencialesBuzon(perfil, q.get("box") || "");
    return Response.json(await message(cred, q.get("path") || "INBOX", uid, { images: q.get("images") === "1" }));
  } catch (e) {
    return fail(e);
  }
}
