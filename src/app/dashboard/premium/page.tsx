"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Crown, Loader2, Lock, RotateCcw, Sparkles, Zap } from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/components/dashboard/DashboardShell";
import { ErrorBanner, cardCls } from "@/components/dashboard/ui";
import type { AppUser, Payment } from "@/types/pizza";

export default function PremiumPage() {
  const { data: session, refetch } = useSession();
  const [me, setMe] = useState<AppUser | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);

  const load = async () => {
    setLoading(true);
    try {
      const [u, p] = await Promise.all([
        apiGet<AppUser>("/api/me"),
        apiGet<{ premium: boolean; payments: Payment[] }>("/api/stripe/payment-status"),
      ]);
      setMe(u);
      setPayments(p.payments || []);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load Premium status");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
  useEffect(() => { load(); }, []);

  const upgrade = async () => {
    setPaying(true);
    setError("");
    try {
      const { url } = await apiPost<{ url: string }>("/api/stripe/create-checkout-session");
      window.location.href = url;
    } catch (e) {
      setPaying(false);
      if (e instanceof ApiError && e.code === "ALREADY_PREMIUM") {
        await refetch();
        load();
        await Swal.fire({ icon: "info", title: "Premium already active", text: "You already have lifetime Premium — no second payment needed.", confirmButtonColor: "#dc2626" });
        return;
      }
      setError(e instanceof ApiError ? e.message : "Could not start checkout");
    }
  };

  if (role !== "vendor" && session?.user) {
    return <ErrorBanner message="Premium is a vendor feature. Register or sign in with a vendor account to continue." />;
  }

  const premium = me?.premium === true;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">Premium Status</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">One-time lifetime payment. No subscription — pay once, sell forever.</p>
      </div>

      {error && <ErrorBanner message={error} />}

      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-red-700 via-red-600 to-orange-500 p-8 text-white sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide">
              <Crown size={14} /> Vendor Premium
            </span>
            <h3 className="mt-4 text-3xl font-extrabold">
              {loading ? "Checking your status…" : premium ? "Premium is active 🎉" : "Unlock unlimited product listings"}
            </h3>
            <p className="mt-2 text-red-50/90">
              {premium
                ? "You have lifetime Premium. Create as many products as you like — each new product still goes through admin approval."
                : "Pay once through secure Stripe Checkout and immediately start adding products to Pizza-House."}
            </p>
            {!premium && !loading && (
              <button type="button" onClick={upgrade} disabled={paying} className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold text-red-700 shadow-lg transition hover:bg-orange-50 disabled:opacity-60">
                {paying ? <Loader2 size={18} className="animate-spin" /> : <Lock size={18} />}
                {paying ? "Redirecting to Stripe…" : "Upgrade to Premium — One-time"}
              </button>
            )}
            {!premium && !loading && (
              <p className="mt-3 text-xs text-red-100/80">Secure checkout by Stripe. Your account email is pre-filled automatically.</p>
            )}
          </div>
          <div className="rounded-3xl bg-white/10 p-6 text-center backdrop-blur">
            <p className="text-xs font-bold uppercase tracking-wider text-red-100/80">Status</p>
            <p className="mt-2 flex items-center justify-center gap-2 text-xl font-extrabold">
              {premium ? <><BadgeCheck size={22} /> Premium</> : <><Zap size={22} /> Standard</>}
            </p>
            <p className="mt-1 text-sm text-red-100/80">{premium ? "Lifetime access" : "Payment required"}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: Sparkles, title: "Unlimited products", text: "List every pizza in your kitchen." },
          { icon: BadgeCheck, title: "Instant unlock", text: "Access right after verified payment." },
          { icon: RotateCcw, title: "Pay once, forever", text: "Lifetime Premium — never billed again." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className={cardCls}>
            <Icon className="text-red-600" size={24} />
            <p className="mt-3 font-bold text-stone-900 dark:text-white">{title}</p>
            <p className="text-sm text-stone-500 dark:text-stone-400">{text}</p>
          </div>
        ))}
      </div>

      <section className={`${cardCls} space-y-4`}>
        <h3 className="font-extrabold text-stone-900 dark:text-white">Payment history</h3>
        {loading ? (
          <div className="h-16 animate-pulse rounded-2xl bg-orange-100 dark:bg-stone-800" />
        ) : payments.length === 0 ? (
          <p className="text-sm text-stone-400">No Premium payments yet.</p>
        ) : (
          <ul className="divide-y divide-orange-50 dark:divide-stone-800">
            {payments.map((p) => (
              <li key={p._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-bold text-stone-900 dark:text-white">
                    ${Number(p.amount).toFixed(2)} {String(p.currency).toUpperCase()} · <span className="capitalize">{p.status}</span>
                  </p>
                  <p className="text-xs text-stone-400">Session: {p.stripeSessionId}</p>
                </div>
                <p className="text-xs text-stone-400">{new Date(p.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
