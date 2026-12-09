import { NextResponse, type NextRequest } from "next/server";

// crm.lynkco.bo sirve la app del CRM (app/crm) en la raíz; en lynkco.bo el CRM no existe.
export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const { pathname } = req.nextUrl;
  if (host.startsWith("crm.")) {
    if (pathname.startsWith("/crm") || /\.[a-z0-9]{2,5}$/i.test(pathname)) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = `/crm${pathname === "/" ? "" : pathname}`;
    return NextResponse.rewrite(url);
  }
  if ((pathname === "/crm" || pathname.startsWith("/crm/")) && process.env.NODE_ENV === "production" && !host.endsWith("localhost")) {
    const url = req.nextUrl.clone();
    url.pathname = "/no-encontrada";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png).*)"],
};
