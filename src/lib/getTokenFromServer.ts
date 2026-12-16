import { headers } from "next/headers";

// Better Auth runs on the Express server now, so ask it for a JWT by
// forwarding the incoming cookies to GET /api/auth/token.
export const getTokenFromServer = async () => {
  try {
    const h = await headers();
    const cookie = h.get("cookie") || "";
    if (!cookie) return undefined;
    const base = (
      process.env.NEXT_PUBLIC_SERVER_BASE_URL || "https://pizza-house-server.vercel.app"
    ).replace(/\/$/, "");
    const res = await fetch(`${base}/api/auth/token`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!res.ok) return undefined;
    const data = await res.json().catch(() => null);
    return data?.token as string | undefined;
  } catch {
    // Public pages can be rendered without an authenticated session.
    return undefined;
  }
};
