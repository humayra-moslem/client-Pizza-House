"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Loader2, RotateCcw, TriangleAlert } from "lucide-react";
import { apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { btnGhost, btnPrimary } from "@/components/dashboard/ui";

type State = "verifying" | "success" | "failed";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const { refetch } = useSession();
  const [state, setState] = useState<State>("verifying");
  const [message, setMessage] = useState("");
  const ran = useRef(false);

  const verify = useCallback(async () => {
    if (!sessionId) {
      setState("failed");
      setMessage("Missing Stripe checkout session. Please return to the Premium page and try again.");
      return;
    }
    setState("verifying");
    setMessage("");
    try {
      // The Express backend independently retrieves & verifies the Stripe session.
      await apiPost("/api/stripe/verify-payment", { sessionId });
      await refetch();
      setState("success");
    } catch (e) {
      setState("failed");
      setMessage(
        e instanceof ApiError
          ? `${e.message} — you can safely retry; verification is idempotent and will not double-charge.`
          : "Verification failed. Please retry."
      );
    }
  }, [sessionId, refetch]);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    verify();
  }, [verify]);

  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div className="rounded-[2rem] border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100 sm:p-10 dark:border-stone-800 dark:bg-stone-900 dark:shadow-none">
        {state === "verifying" && (
          <>
            <Loader2 size={52} className="mx-auto animate-spin text-red-600" />
            <h2 className="mt-5 text-2xl font-extrabold text-stone-900 dark:text-white">Verifying your payment…</h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              Our server is confirming the payment directly with Stripe. This usually takes a few seconds.
            </p>
          </>
        )}
        {state === "success" && (
          <>
            <BadgeCheck size={56} className="mx-auto text-emerald-500" />
            <h2 className="mt-5 text-2xl font-extrabold text-stone-900 dark:text-white">Premium activated! 🎉</h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
              Your payment was verified by our server and lifetime Premium is now active on your account. You can start adding products right away — no need to log out.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/products/new" className={btnPrimary}>Add Your First Product</Link>
              <Link href="/dashboard/premium" className={btnGhost}>View Premium Status</Link>
            </div>
          </>
        )}
        {state === "failed" && (
          <>
            <TriangleAlert size={52} className="mx-auto text-amber-500" />
            <h2 className="mt-5 text-2xl font-extrabold text-stone-900 dark:text-white">Verification pending</h2>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">{message}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={verify} className={btnPrimary}>
                <RotateCcw size={16} /> Retry verification
              </button>
              <Link href="/dashboard/premium" className={btnGhost}>Back to Premium</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PremiumSuccessPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-stone-400">Loading…</div>}>
      <SuccessInner />
    </Suspense>
  );
}
