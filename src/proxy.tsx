import { NextResponse } from "next/server";

// Authentication is handled client-side by DashboardShell/useSession.
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
