"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Swal from "sweetalert2";
import { apiGet, apiPatch, ApiError } from "@/lib/api";
import { EmptyState, ErrorBanner, OrderStatusBadge, btnGhost } from "@/components/dashboard/ui";
import type { Order, OrderStatus } from "@/types/pizza";

const FILTERS: { label: string; value: "" | OrderStatus }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"" | OrderStatus>("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = filter ? `?status=${filter}` : "";
      setOrders(await apiGet<Order[]>(`/api/orders/mine${qs}`));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
  useEffect(() => { load(); }, [load]);

  const cancel = async (o: Order) => {
    const confirm = await Swal.fire({
      title: "Cancel this order?",
      text: `${o.productName} × ${o.quantity}`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, cancel it",
      cancelButtonText: "Keep order",
      confirmButtonColor: "#dc2626",
    });
    if (!confirm.isConfirmed) return;
    setBusyId(o._id);
    try {
      await apiPatch(`/api/orders/${o._id}/cancel`);
      await Swal.fire({ icon: "success", title: "Order cancelled", confirmButtonColor: "#dc2626" });
      load();
    } catch (e) {
      await Swal.fire({ icon: "error", title: "Could not cancel", text: e instanceof ApiError ? e.message : "Try again", confirmButtonColor: "#dc2626" });
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">My Orders</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">Track and manage your Pizza-House orders.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === f.value
                ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow"
                : "border border-orange-200 bg-white text-stone-600 hover:bg-orange-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders found" text="When you order a pizza it will appear here." />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <article key={o._id} className="flex flex-wrap items-center gap-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <Image src={o.productImage} alt={o.productName} width={72} height={72} className="size-[72px] rounded-2xl object-cover" unoptimized />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-stone-900 dark:text-white">{o.productName}</p>
                <p className="text-xs text-stone-400">
                  Vendor: {o.vendorName || "—"} · Qty {o.quantity} · {new Date(o.createdAt).toLocaleString()}
                </p>
                <p className="mt-1 text-sm font-extrabold text-red-600">${Number(o.totalAmount).toFixed(2)}</p>
              </div>
              <OrderStatusBadge status={o.status} />
              {(o.status === "pending" || o.status === "accepted") && (
                <button type="button" disabled={busyId === o._id} onClick={() => cancel(o)} className={`${btnGhost} text-red-600 hover:bg-red-50 dark:hover:bg-stone-800`}>
                  {busyId === o._id ? "Cancelling…" : "Cancel order"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
