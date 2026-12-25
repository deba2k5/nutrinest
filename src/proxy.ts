import { type NextRequest, NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";

// Old addresses that should send visitors (and search engines) to the store's own domain, keeping the path.
const CANONICAL = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : null;
const MOVED_HOSTS = new Set(["nutrinest-ivory.vercel.app"]);

// Mounts Auth0's /auth/* routes and keeps the sign-in session fresh. Does nothing until Auth0 is configured.
export async function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (CANONICAL && MOVED_HOSTS.has(host) && CANONICAL.host !== host) {
    const to = new URL(request.nextUrl.pathname + request.nextUrl.search, CANONICAL);
    return NextResponse.redirect(to, 308);
  }
  if (!auth0) return NextResponse.next();
  return auth0.middleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|uploads/|icon.svg|favicon.ico|sitemap.xml|robots.txt).*)"],
};
