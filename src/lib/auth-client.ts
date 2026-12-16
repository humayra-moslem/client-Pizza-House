import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";

// Better Auth now runs on the existing Express server (no Next.js API routes).
const serverUrl =
  process.env.NEXT_PUBLIC_SERVER_BASE_URL || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: serverUrl.replace(/\/$/, ""),

  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    jwtClient(),
    inferAdditionalFields<{
      role: string;
      premium: boolean;
    }>(),
  ],
});

export const { signIn, signUp, signOut, updateUser, useSession } = authClient;
