import { type NextRequest, NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";

// Mounts Auth0's /auth/* routes and keeps the sign-in session fresh. Does nothing until Auth0 is configured.
export async function proxy(request: NextRequest) {
  if (!auth0) return NextResponse.next();
  return auth0.middleware(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|uploads/|icon.svg|favicon.ico|sitemap.xml|robots.txt).*)"],
};
