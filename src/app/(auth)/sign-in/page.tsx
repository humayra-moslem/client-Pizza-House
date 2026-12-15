"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock, Mail, Pizza } from "lucide-react";
import { signIn } from "@/lib/auth-client";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 18.9 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function SignInInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const rawCallback = params.get("callbackUrl") || "";
  const safeCallback = rawCallback.startsWith("/") && !rawCallback.startsWith("//") ? rawCallback : "/dashboard";
  const getFrontendCallbackUrl = () => new URL(safeCallback, window.location.origin).toString();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      const result = await signIn.email({
        email: formData.get("email") as string,
        password: formData.get("password") as string,
        callbackURL: getFrontendCallbackUrl(),
      });
      if (result.error) {
        setError(result.error.message || "Invalid credentials");
        setLoading(false);
      } else {
        router.push(safeCallback);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: getFrontendCallbackUrl() });
    } catch {
      setError("Could not start Google sign-in. Please try again.");
      setGoogleLoading(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-orange-200 px-4 py-3 pl-11 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] px-5 py-12 dark:bg-stone-950">
      <div className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100 dark:border-stone-800 dark:bg-stone-900 dark:shadow-none">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-orange-200">
            <Pizza size={30} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">Welcome Back!</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Sign in to continue to Pizza-House.</p>
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-orange-200 bg-white py-3 text-sm font-bold text-stone-700 transition hover:bg-orange-50 disabled:opacity-60 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
        >
          {googleLoading ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
          <span className="h-px flex-1 bg-stone-200 dark:bg-stone-700" /> or <span className="h-px flex-1 bg-stone-200 dark:bg-stone-700" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="email" name="email" required placeholder="Enter your email" className={inputCls} />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="password" name="password" required placeholder="Enter your password" className={inputCls} />
            </div>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-950/40">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-red-600 hover:text-red-700">Register</Link>
        </div>
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-stone-400">Loading…</main>}>
      <SignInInner />
    </Suspense>
  );
}
