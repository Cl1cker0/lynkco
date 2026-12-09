import { buzonesDe, credencialesBuzon, fail, requireUser } from "@/lib/crm/server";
import { unseenInbox } from "@/lib/crm/mail";

// Contador de no leídos por buzón (para la insignia y el aviso de correo nuevo).
export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    const boxes = await buzonesDe(perfil);
    const out: Record<string, { unseen: number; uidNext: number }> = {};
    await Promise.all(
      boxes.map(async (b) => {
        try {
          out[b.direccion] = await unseenInbox(await credencialesBuzon(perfil, b.direccion));
        } catch {
          out[b.direccion] = { unseen: 0, uidNext: 0 };
        }
      }),
    );
    return Response.json(out);
  } catch (e) {
    return fail(e);
  }
}
