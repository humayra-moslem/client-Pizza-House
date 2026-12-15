import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Optimistic cookie check only (Better Auth runs on the Express server now).
// Real session/role verification always happens in the Express backend.
export function proxy(request: NextRequest) {
  const hasSessionCookie = request.cookies
    .getAll()
    .some((c) => c.name.includes("better-auth.session_token"));
  if (!hasSessionCookie) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
