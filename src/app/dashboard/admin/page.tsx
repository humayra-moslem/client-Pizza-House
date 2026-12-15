"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  BadgeCheck, CheckCircle2, Clock3, Crown, Package, Search, Settings as SettingsIcon,
  ShieldCheck, ShoppingBag, Users, XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPatch, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/components/dashboard/DashboardShell";
import {
  EmptyState, ErrorBanner, OrderStatusBadge, ProductStatusBadge, StatCard,
  btnGhost, cardCls, inputCls,
} from "@/components/dashboard/ui";
import type { AppUser, Order, Payment, Product } from "@/types/pizza";

interface AdminStats {
  totalUsers: number; totalVendors: number; totalCustomers: number; totalAdmins: number;
  premiumVendors: number; totalProducts: number; pendingProducts: number;
  approvedProducts: number; rejectedProducts: number; totalOrders: number;
  pendingOrders: number; completedOrders: number; totalPayments: number;
}

type Tab = "overview" | "users" | "vendors" | "customers" | "approvals" | "products" | "orders" | "payments" | "settings";
const TABS: Tab[] = ["overview", "users", "vendors", "customers", "approvals", "products", "orders", "payments", "settings"];

function AdminInner() {
  const params = useSearchParams();
  const tabParam = params.get("tab") as Tab | null;
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : "overview";
  const { data: session } = useSession();
  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (role !== "admin") return;
    apiGet<AdminStats>("/api/admin/stats").then(setStats).catch((e) => setError(e.message || "Failed to load stats"));
  }, [role]);

  if (session?.user && role !== "admin") {
    return <ErrorBanner message="Admin access only. This dashboard is restricted to Pizza-House administrators." />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-stone-900 dark:text-white">
          <ShieldCheck className="text-red-600" /> Admin Dashboard
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">Users, vendors, product approvals, orders and payments.</p>
      </div>
      {error && <ErrorBanner message={error} />}

      {(tab === "overview") && (
        stats ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={Users} label="Total users" value={stats.totalUsers} tone="orange" />
            <StatCard icon={Package} label="Vendors" value={stats.totalVendors} tone="red" />
            <StatCard icon={Users} label="Customers" value={stats.totalCustomers} tone="stone" />
            <StatCard icon={Crown} label="Premium vendors" value={stats.premiumVendors} tone="amber" />
            <StatCard icon={Package} label="Total products" value={stats.totalProducts} tone="orange" />
            <StatCard icon={Clock3} label="Pending approvals" value={stats.pendingProducts} tone="amber" />
            <StatCard icon={ShoppingBag} label="Total orders" value={stats.totalOrders} tone="red" />
            <StatCard icon={CheckCircle2} label="Completed orders" value={stats.completedOrders} tone="green" />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />
            ))}
          </div>
        )
      )}

      {(tab === "users" || tab === "vendors" || tab === "customers") && (
        <UsersSection fixedRole={tab === "users" ? "" : tab === "vendors" ? "vendor" : "user"} heading={tab === "users" ? "All Users" : tab === "vendors" ? "All Vendors" : "All Customers"} />
      )}
      {tab === "approvals" && <ProductsSection mode="approvals" />}
      {tab === "products" && <ProductsSection mode="all" />}
      {tab === "orders" && <OrdersSection />}
      {tab === "payments" && <PaymentsSection />}
      {tab === "settings" && (
        <section className={`${cardCls} space-y-4`}>
          <h3 className="flex items-center gap-2 font-extrabold text-stone-900 dark:text-white"><SettingsIcon size={19} className="text-red-600" /> Settings</h3>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-2xl bg-orange-50 p-4 dark:bg-stone-800">
              <p className="font-bold text-stone-800 dark:text-stone-100">Payments</p>
              <p className="mt-1 text-stone-500 dark:text-stone-400">Stripe Checkout (one-time, no webhooks). Premium activation happens only after Express server verification against Stripe.</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4 dark:bg-stone-800">
              <p className="font-bold text-stone-800 dark:text-stone-100">Images</p>
              <p className="mt-1 text-stone-500 dark:text-stone-400">Profile &amp; product images are hosted via ImgBB through the Express server (API key stays server-side).</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4 dark:bg-stone-800">
              <p className="font-bold text-stone-800 dark:text-stone-100">Roles</p>
              <p className="mt-1 text-stone-500 dark:text-stone-400">Admin accounts are promoted manually in MongoDB only — never through signup. See PROJECT_CONTEXT.md.</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4 dark:bg-stone-800">
              <p className="font-bold text-stone-800 dark:text-stone-100">Theme</p>
              <p className="mt-1 text-stone-500 dark:text-stone-400">Use the sun/moon toggle in the dashboard header. Your preference is saved on this device.</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function UsersSection({ fixedRole, heading }: { fixedRole: string; heading: string }) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState(fixedRole);
  const [premiumFilter, setPremiumFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [selected, setSelected] = useState<AppUser | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (fixedRole) qs.set("role", fixedRole);
      else if (roleFilter) qs.set("role", roleFilter);
      if (premiumFilter) qs.set("premium", premiumFilter);
      if (search.trim()) qs.set("search", search.trim());
      const d = await apiGet<{ users: AppUser[]; pages: number }>(`/api/admin/users?${qs}`);
      setUsers(d.users || []);
      setPages(d.pages || 1);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [page, fixedRole, roleFilter, premiumFilter, search]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- reset to first page on filter change
  useEffect(() => { setPage(1); }, [fixedRole, roleFilter, premiumFilter, search]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
  useEffect(() => { load(); }, [load]);

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-extrabold text-stone-900 dark:text-white">{heading}</h3>
      <div className="grid gap-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm md:grid-cols-4 dark:border-stone-800 dark:bg-stone-900">
        <label className="relative md:col-span-2">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" className={`${inputCls} pl-9`} />
        </label>
        {!fixedRole && (
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={inputCls}>
            <option value="">All roles</option>
            <option value="user">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="admin">Admins</option>
          </select>
        )}
        <select value={premiumFilter} onChange={(e) => setPremiumFilter(e.target.value)} className={inputCls}>
          <option value="">Premium: any</option>
          <option value="true">Premium</option>
          <option value="false">Not premium</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 bg-orange-50/60 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Premium</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-10 animate-pulse rounded-xl bg-orange-100 dark:bg-stone-800" /></td></tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-stone-400">No users found.</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="border-b border-orange-50 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {u.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.image} alt="" className="size-10 rounded-full object-cover" />
                      ) : (
                        <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-bold text-white">{(u.name || "U").charAt(0).toUpperCase()}</span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-stone-900 dark:text-white">{u.name}</p>
                        <p className="truncate text-xs text-stone-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize">{u.role === "user" ? "Customer" : u.role}</td>
                  <td className="px-4 py-3">{u.premium ? <span className="inline-flex items-center gap-1 font-bold text-amber-600"><Crown size={15} /> Premium</span> : <span className="text-stone-400">—</span>}</td>
                  <td className="px-4 py-3">{u.role === "vendor" ? ((u as AppUser & { productCount?: number }).productCount ?? 0) : "—"}</td>
                  <td className="px-4 py-3 text-stone-500">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3"><button type="button" onClick={() => setSelected(u)} className="font-bold text-red-600 hover:text-red-700">View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Prev</button>
          <span className="text-sm text-stone-500">Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Next</button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-4">
              {selected.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.image} alt="" className="size-16 rounded-full object-cover" />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-xl font-bold text-white">{(selected.name || "U").charAt(0).toUpperCase()}</span>
              )}
              <div>
                <p className="text-lg font-extrabold text-stone-900 dark:text-white">{selected.name}</p>
                <p className="text-sm text-stone-400">{selected.email}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-stone-400">Role</dt><dd className="font-bold capitalize text-stone-800 dark:text-stone-100">{selected.role === "user" ? "Customer" : selected.role}</dd></div>
              <div className="flex justify-between"><dt className="text-stone-400">Premium</dt><dd className="font-bold text-stone-800 dark:text-stone-100">{selected.premium ? "Yes" : "No"}</dd></div>
              <div className="flex justify-between"><dt className="text-stone-400">Joined</dt><dd className="font-bold text-stone-800 dark:text-stone-100">{selected.createdAt ? new Date(selected.createdAt).toLocaleString() : "—"}</dd></div>
            </dl>
            <button type="button" onClick={() => setSelected(null)} className={`${btnGhost} mt-6 w-full`}>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}

function ProductsSection({ mode }: { mode: "approvals" | "all" }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(mode === "approvals" ? "pending" : "");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) qs.set("status", status);
      if (search.trim()) qs.set("search", search.trim());
      const d = await apiGet<{ products: Product[]; pages: number }>(`/api/admin/products?${qs}`);
      setProducts(d.products || []);
      setPages(d.pages || 1);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- reset to first page on filter change
  useEffect(() => { setPage(1); }, [status, search]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
  useEffect(() => { load(); }, [load]);

  const setProductStatus = async (p: Product, next: "approved" | "rejected" | "pending") => {
    const confirm = await Swal.fire({
      title: `${next === "approved" ? "Approve" : next === "rejected" ? "Reject" : "Move to pending"} this product?`,
      text: p.name,
      icon: next === "rejected" ? "warning" : "question",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: next === "approved" ? "Approve" : next === "rejected" ? "Reject" : "Set pending",
    });
    if (!confirm.isConfirmed) return;
    setBusyId(p._id);
    try {
      await apiPatch(`/api/admin/products/${p._id}/status`, { status: next });
      await Swal.fire({ icon: "success", title: `Product ${next}`, confirmButtonColor: "#dc2626" });
      load();
    } catch (e) {
      await Swal.fire({ icon: "error", title: "Failed", text: e instanceof ApiError ? e.message : "Try again", confirmButtonColor: "#dc2626" });
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-extrabold text-stone-900 dark:text-white">{mode === "approvals" ? "Product Approvals" : "All Products"}</h3>
      <div className="grid gap-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm md:grid-cols-3 dark:border-stone-800 dark:bg-stone-900">
        <label className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" className={`${inputCls} pl-9`} />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <p className="hidden items-center text-xs text-stone-400 md:flex">Pending products are not publicly visible.</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />)}
        </div>
      ) : products.length === 0 ? (
        <EmptyState title="No products found" text="Products submitted by vendors will appear here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {products.map((p) => (
            <article key={p._id} className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <div className="relative h-40 bg-orange-50 dark:bg-stone-800">
                <Image src={p.image} alt={p.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" unoptimized />
                <span className="absolute right-3 top-3"><ProductStatusBadge status={p.status} /></span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold text-stone-900 dark:text-white">{p.name}</p>
                  <p className="shrink-0 font-extrabold text-red-600">${Number(p.price).toFixed(2)}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{p.description}</p>
                <p className="mt-2 text-xs text-stone-400">
                  Vendor: {p.vendorName || "—"} ({p.vendorEmail || ""}) · {p.category}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/products/${p._id}`} className={btnGhost}>View</Link>
                  {p.status !== "approved" && (
                    <button type="button" disabled={busyId === p._id} onClick={() => setProductStatus(p, "approved")} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
                      <CheckCircle2 size={15} /> Approve
                    </button>
                  )}
                  {p.status !== "rejected" && (
                    <button type="button" disabled={busyId === p._id} onClick={() => setProductStatus(p, "rejected")} className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100 disabled:opacity-50">
                      <XCircle size={15} /> Reject
                    </button>
                  )}
                  {p.status === "approved" && (
                    <button type="button" disabled={busyId === p._id} onClick={() => setProductStatus(p, "pending")} className={`${btnGhost} disabled:opacity-50`}>Move to pending</button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((x) => x - 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Prev</button>
          <span className="text-sm text-stone-500">Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((x) => x + 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Next</button>
        </div>
      )}
    </section>
  );
}

function OrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams({ page: String(page), limit: "20" });
      if (status) qs.set("status", status);
      if (search.trim()) qs.set("search", search.trim());
      const d = await apiGet<{ orders: Order[]; pages: number }>(`/api/admin/orders?${qs}`);
      setOrders(d.orders || []);
      setPages(d.pages || 1);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- reset to first page on filter change
  useEffect(() => { setPage(1); }, [status, search]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
  useEffect(() => { load(); }, [load]);

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-extrabold text-stone-900 dark:text-white">All Orders</h3>
      <div className="grid gap-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm md:grid-cols-3 dark:border-stone-800 dark:bg-stone-900">
        <label className="relative md:col-span-2">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product, customer or vendor…" className={`${inputCls} pl-9`} />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {error && <ErrorBanner message={error} />}
      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 bg-orange-50/60 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400">
                <th className="px-4 py-3">Product</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Vendor</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-10 animate-pulse rounded-xl bg-orange-100 dark:bg-stone-800" /></td></tr>)
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-stone-400">No orders found.</td></tr>
              ) : orders.map((o) => (
                <tr key={o._id} className="border-b border-orange-50 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><Image src={o.productImage} alt="" width={40} height={40} className="size-10 rounded-xl object-cover" unoptimized /><span className="font-bold text-stone-900 dark:text-white">{o.productName}</span></div></td>
                  <td className="px-4 py-3">{o.customerName}<br /><span className="text-xs text-stone-400">{o.customerEmail}</span></td>
                  <td className="px-4 py-3">{o.vendorName}<br /><span className="text-xs text-stone-400">{o.vendorEmail}</span></td>
                  <td className="px-4 py-3">{o.quantity}</td>
                  <td className="px-4 py-3 font-bold text-red-600">${Number(o.totalAmount).toFixed(2)}</td>
                  <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-stone-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((x) => x - 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Prev</button>
          <span className="text-sm text-stone-500">Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((x) => x + 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Next</button>
        </div>
      )}
    </section>
  );
}

function PaymentsSection() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<Payment[]>("/api/admin/payments")
      .then(setPayments)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load payments"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="space-y-4">
      <h3 className="text-lg font-extrabold text-stone-900 dark:text-white">Payment Records</h3>
      <p className="text-xs text-stone-400">Vendor Premium payments verified through Stripe on the Express server. Premium can never be activated from this panel without a verified payment.</p>
      {error && <ErrorBanner message={error} />}
      <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-orange-100 bg-orange-50/60 text-xs uppercase tracking-wide text-stone-500 dark:border-stone-800 dark:bg-stone-800/60 dark:text-stone-400">
                <th className="px-4 py-3">Vendor</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Stripe Session</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Premium</th><th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-10 animate-pulse rounded-xl bg-orange-100 dark:bg-stone-800" /></td></tr>)
              ) : payments.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-stone-400">No payment records yet.</td></tr>
              ) : payments.map((p) => (
                <tr key={p._id} className="border-b border-orange-50 last:border-0 dark:border-stone-800">
                  <td className="px-4 py-3"><span className="font-bold text-stone-900 dark:text-white">{p.userName || "—"}</span><br /><span className="text-xs text-stone-400">{p.userEmail}</span></td>
                  <td className="px-4 py-3 font-bold text-stone-900 dark:text-white">${Number(p.amount).toFixed(2)} {String(p.currency).toUpperCase()}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-xs text-stone-500" title={p.stripeSessionId}>{p.stripeSessionId}</td>
                  <td className="px-4 py-3 capitalize">{p.status}</td>
                  <td className="px-4 py-3">{p.premiumActive ? <span className="inline-flex items-center gap-1 font-bold text-emerald-600"><BadgeCheck size={15} /> Active</span> : "—"}</td>
                  <td className="px-4 py-3 text-stone-500">{new Date(p.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-stone-400">Loading admin dashboard…</div>}>
      <AdminInner />
    </Suspense>
  );
}
