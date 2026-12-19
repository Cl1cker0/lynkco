import { NextResponse, type NextRequest } from "next/server";

// Reescritura interna: Next recibe X-Forwarded-Proto https de nginx pero escucha en http;
// si el protocolo no coincide trata el destino como externo y falla al hacer proxy.
function interna(req: NextRequest, pathname: string) {
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  url.protocol = "http:";
  return NextResponse.rewrite(url);
}

// crm.lynkco.bo sirve la app del CRM (app/crm) en la raíz; en lynkco.bo el CRM no existe.
export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const { pathname } = req.nextUrl;
  if (host.startsWith("crm.")) {
    if (pathname.startsWith("/crm") || /\.[a-z0-9]{2,5}$/i.test(pathname)) return NextResponse.next();
    return interna(req, `/crm${pathname === "/" ? "" : pathname}`);
  }
  // launchevent.lynkco.bo: el video del evento de lanzamiento (QR para fábrica).
  if (host.startsWith("launchevent.")) {
    if (pathname.startsWith("/lanzamiento") || /\.[a-z0-9]{2,5}$/i.test(pathname)) return NextResponse.next();
    return interna(req, "/lanzamiento");
  }
  if ((pathname === "/crm" || pathname.startsWith("/crm/")) && process.env.NODE_ENV === "production" && !host.endsWith("localhost")) {
    return interna(req, "/no-encontrada");
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png).*)"],
};
