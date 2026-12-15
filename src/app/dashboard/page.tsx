"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BadgeCheck, CheckCircle2, Clock3, Crown, Package, ShoppingBag, XCircle } from "lucide-react";
import { apiGet } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/components/dashboard/DashboardShell";
import { ErrorBanner, OrderStatusBadge, StatCard } from "@/components/dashboard/ui";
import type { Order } from "@/types/pizza";

interface Stats {
  customer: { totalOrders: number; pending: number; accepted: number; completed: number; cancelled: number; recentOrders: Order[] };
  vendor: {
    totalProducts: number; approved: number; pending: number;
    incoming: { total: number; pending: number; accepted: number; completed: number; cancelled: number };
    recentIncoming: Order[];
  };
}

export default function DashboardOverviewPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  const user = session?.user as { role?: string; premium?: boolean } | undefined;
  const role = normalizeRole(user?.role);

  useEffect(() => {
    if (role === "admin") router.replace("/dashboard/admin");
  }, [role, router]);

  useEffect(() => {
    if (!session?.user || role === "admin") return;
    apiGet<Stats>("/api/me/stats")
      .then(setStats)
      .catch((e) => setError(e.message || "Failed to load dashboard"));
  }, [session, role]);

  if (role === "admin") return <p className="text-stone-400">Opening admin dashboard…</p>;
  if (error) return <ErrorBanner message={error} />;
  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />
        ))}
      </div>
    );
  }

  const recent = role === "vendor" ? stats.vendor.recentIncoming : stats.customer.recentOrders;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">
          Welcome back{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""} 👋
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          {role === "vendor" ? "Here is what is happening in your pizza kitchen today." : "Your Pizza-House activity at a glance."}
        </p>
      </div>

      {role === "vendor" && !user?.premium && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-red-700 to-orange-500 p-5 text-white">
          <div className="flex items-center gap-3">
            <Crown size={28} />
            <div>
              <p className="font-extrabold">Unlock product creation with Premium</p>
              <p className="text-sm text-red-50/90">One-time lifetime payment. No subscription.</p>
            </div>
          </div>
          <Link href="/dashboard/premium" className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-red-700 transition hover:bg-orange-50">
            Upgrade Now
          </Link>
        </div>
      )}
      {role === "vendor" && user?.premium && (
        <div className="flex items-center gap-3 rounded-3xl bg-emerald-50 px-5 py-4 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          <BadgeCheck size={22} />
          <p className="text-sm font-semibold">Premium is active — you can create unlimited products.</p>
        </div>
      )}

      {role === "user" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={ShoppingBag} label="Total orders" value={stats.customer.totalOrders} tone="orange" />
          <StatCard icon={Clock3} label="Pending" value={stats.customer.pending} tone="amber" />
          <StatCard icon={CheckCircle2} label="Accepted" value={stats.customer.accepted} tone="red" />
          <StatCard icon={XCircle} label="Cancelled" value={stats.customer.cancelled} tone="stone" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Package} label="Total products" value={stats.vendor.totalProducts} tone="orange" />
          <StatCard icon={BadgeCheck} label="Approved" value={stats.vendor.approved} tone="green" />
          <StatCard icon={Clock3} label="Pending approval" value={stats.vendor.pending} tone="amber" />
          <StatCard icon={ShoppingBag} label="Incoming orders" value={stats.vendor.incoming.total} tone="red" />
          <StatCard icon={Clock3} label="Orders pending" value={stats.vendor.incoming.pending} tone="amber" />
          <StatCard icon={CheckCircle2} label="Orders accepted" value={stats.vendor.incoming.accepted} tone="red" />
          <StatCard icon={BadgeCheck} label="Completed" value={stats.vendor.incoming.completed} tone="green" />
          <StatCard icon={XCircle} label="Cancelled" value={stats.vendor.incoming.cancelled} tone="stone" />
        </div>
      )}

      <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-stone-900 dark:text-white">
            {role === "vendor" ? "Recent incoming orders" : "Recent orders"}
          </h3>
          <Link href={role === "vendor" ? "/dashboard/incoming" : "/dashboard/orders"} className="text-sm font-bold text-red-600 hover:text-red-700">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-400">Nothing here yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-orange-50 dark:divide-stone-800">
            {recent.map((o) => (
              <li key={o._id} className="flex items-center gap-4 py-3">
                <Image src={o.productImage} alt="" width={52} height={52} className="size-[52px] rounded-2xl object-cover" unoptimized />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-stone-900 dark:text-white">{o.productName}</p>
                  <p className="text-xs text-stone-400">
                    {role === "vendor" ? `Customer: ${o.customerName || o.customerEmail || ""} · ` : `Vendor: ${o.vendorName || ""} · `}
                    {new Date(o.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="hidden text-sm font-bold text-stone-700 sm:block dark:text-stone-200">${Number(o.totalAmount).toFixed(2)}</span>
                <OrderStatusBadge status={o.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
