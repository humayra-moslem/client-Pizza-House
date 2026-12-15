"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { apiDelete, apiGet, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/components/dashboard/DashboardShell";
import { EmptyState, ErrorBanner, ProductStatusBadge, btnGhost, btnPrimary } from "@/components/dashboard/ui";
import type { Product, ProductStatus } from "@/types/pizza";

const FILTERS: { label: string; value: "" | ProductStatus }[] = [
  { label: "All", value: "" },
  { label: "Approved", value: "approved" },
  { label: "Pending", value: "pending" },
  { label: "Rejected", value: "rejected" },
];

export default function MyProductsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"" | ProductStatus>("");
  const [deletingId, setDeletingId] = useState("");

  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);
  const premium = (session?.user as { premium?: boolean } | undefined)?.premium === true;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = filter ? `?status=${filter}` : "";
      setProducts(await apiGet<Product[]>(`/api/products/mine${qs}`));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
    if (session?.user && role === "vendor") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, filter]);

  const remove = async (p: Product) => {
    const confirm = await Swal.fire({
      title: "Delete this product?",
      text: p.name,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      confirmButtonColor: "#dc2626",
    });
    if (!confirm.isConfirmed) return;
    setDeletingId(p._id);
    try {
      await apiDelete(`/api/products/${p._id}`);
      await Swal.fire({ icon: "success", title: "Product deleted", confirmButtonColor: "#dc2626" });
      load();
    } catch (e) {
      await Swal.fire({ icon: "error", title: "Could not delete", text: e instanceof ApiError ? e.message : "Try again", confirmButtonColor: "#dc2626" });
    } finally {
      setDeletingId("");
    }
  };

  if (session?.user && role !== "vendor") {
    return <EmptyState title="Vendors only" text="This page is available to vendor accounts." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">My Products</h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">Manage your pizzas and approval status.</p>
        </div>
        <Link href={premium ? "/dashboard/products/new" : "/dashboard/premium"} className={btnPrimary}>
          <PlusCircle size={17} /> Add Product
        </Link>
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
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products yet"
          text={premium ? "Add your first pizza — it will go live after admin approval." : "Upgrade to Premium to unlock product creation."}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {products.map((p) => (
            <article key={p._id} className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <div className="relative h-40 bg-orange-50 dark:bg-stone-800">
                <Image src={p.image} alt={p.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" unoptimized />
                <span className="absolute right-3 top-3">
                  <ProductStatusBadge status={p.status} />
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-stone-900 dark:text-white">{p.name}</p>
                    <p className="text-xs text-stone-400">{p.category} · {new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                  <p className="shrink-0 font-extrabold text-red-600">${Number(p.price).toFixed(2)}</p>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{p.description}</p>
                {p.status === "pending" && (
                  <p className="mt-2 text-xs font-medium text-amber-600">Waiting for admin approval — not visible publicly yet.</p>
                )}
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => router.push(`/dashboard/products/${p._id}/edit`)} className={`${btnGhost} flex-1`}>
                    <Pencil size={15} /> Edit
                  </button>
                  <button type="button" disabled={deletingId === p._id} onClick={() => remove(p)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50">
                    <Trash2 size={15} /> {deletingId === p._id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
