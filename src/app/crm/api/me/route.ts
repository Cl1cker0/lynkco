import { buzonesDe, fail, requireUser } from "@/lib/crm/server";

export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    return Response.json({ perfil, buzones: await buzonesDe(perfil) });
  } catch (e) {
    return fail(e);
  }
}
