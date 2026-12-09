import { credencialesBuzon, fail, requireUser } from "@/lib/crm/server";
import { messages } from "@/lib/crm/mail";

export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    const q = new URL(req.url).searchParams;
    const cred = await credencialesBuzon(perfil, q.get("box") || "");
    return Response.json(
      await messages(cred, q.get("path") || "INBOX", {
        page: Number(q.get("page") || 0),
        q: q.get("q") || undefined,
        unread: q.get("unread") === "1",
      }),
    );
  } catch (e) {
    return fail(e);
  }
}
