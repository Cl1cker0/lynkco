import { fail, forgetSessions, requireUser } from "@/lib/crm/server";
import { setPassword } from "@/lib/crm/mox";

// Cambio de contraseña propio: una sola contraseña para el CRM y el correo.
export async function POST(req: Request) {
  try {
    const perfil = await requireUser(req);
    const b = await req.json().catch(() => ({}));
    const r = await setPassword(perfil.id, perfil.correo, String(b.password || ""));
    forgetSessions();
    return Response.json({ ok: true, ...r });
  } catch (e) {
    return fail(e);
  }
}
