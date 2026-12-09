import { credencialesBuzon, fail, requireUser } from "@/lib/crm/server";
import { folders } from "@/lib/crm/mail";

export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    const box = new URL(req.url).searchParams.get("box") || "";
    return Response.json({ folders: await folders(await credencialesBuzon(perfil, box)) });
  } catch (e) {
    return fail(e);
  }
}
