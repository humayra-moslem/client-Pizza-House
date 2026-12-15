import type { LucideIcon } from "lucide-react";
import type { OrderStatus, ProductStatus } from "@/types/pizza";

export function StatCard({
  icon: Icon,
  label,
  value,
  tone = "red",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  tone?: "red" | "green" | "amber" | "stone" | "orange";
}) {
  const tones: Record<string, string> = {
    red: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300",
    green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300",
    orange: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300",
    stone: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300",
  };
  return (
    <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${tones[tone]}`}>
        <Icon size={21} />
      </span>
      <p className="mt-3 text-2xl font-extrabold text-stone-900 dark:text-white">{value}</p>
      <p className="text-sm text-stone-500 dark:text-stone-400">{label}</p>
    </div>
  );
}

const PRODUCT_BADGE: Record<ProductStatus, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
};

const ORDER_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  accepted: "bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300",
};

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${PRODUCT_BADGE[status] || PRODUCT_BADGE.pending}`}>
      {status}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold capitalize ${ORDER_BADGE[status] || ORDER_BADGE.pending}`}>
      {status}
    </span>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-orange-200 px-6 py-14 text-center dark:border-stone-700">
      <p className="text-lg font-bold text-stone-800 dark:text-white">{title}</p>
      {text && <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{text}</p>}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
      {message}
    </div>
  );
}

export const cardCls =
  "rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900";
export const inputCls =
  "w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60";
export const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-orange-50 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800";
