import { credencialesBuzon, fail, requireUser } from "@/lib/crm/server";

// Datos para configurar el correo en el teléfono u Outlook.
export async function GET(req: Request) {
  try {
    const perfil = await requireUser(req);
    const box = new URL(req.url).searchParams.get("box") || "";
    const c = await credencialesBuzon(perfil, box);
    return Response.json({
      usuario: c.user,
      clave: c.pass,
      imap: { host: "mail.lynkco.bo", puerto: 993, seguridad: "SSL/TLS" },
      smtp: { host: "mail.lynkco.bo", puerto: 465, seguridad: "SSL/TLS" },
    });
  } catch (e) {
    return fail(e);
  }
}
