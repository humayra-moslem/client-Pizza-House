"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BadgeDollarSign, Crown, Home, LayoutDashboard, LogOut, Menu, Package,
  Pizza, PlusCircle, ReceiptText, Settings, ShoppingBag, Users, UserRound,
  type LucideIcon,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";

type NavItem = { label: string; href: string; icon: LucideIcon };

const USER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Orders", href: "/dashboard/orders", icon: ShoppingBag },
  { label: "Profile Settings", href: "/dashboard/profile", icon: UserRound },
];

const VENDOR_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Products", href: "/dashboard/products", icon: Package },
  { label: "Add Product", href: "/dashboard/products/new", icon: PlusCircle },
  { label: "Incoming Orders", href: "/dashboard/incoming", icon: ShoppingBag },
  { label: "Premium Status", href: "/dashboard/premium", icon: Crown },
  { label: "Profile Settings", href: "/dashboard/profile", icon: UserRound },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "All Users", href: "/dashboard/admin?tab=users", icon: Users },
  { label: "All Vendors", href: "/dashboard/admin?tab=vendors", icon: Package },
  { label: "All Customers", href: "/dashboard/admin?tab=customers", icon: UserRound },
  { label: "Product Approvals", href: "/dashboard/admin?tab=approvals", icon: Pizza },
  { label: "All Products", href: "/dashboard/admin?tab=products", icon: ReceiptText },
  { label: "All Orders", href: "/dashboard/admin?tab=orders", icon: ShoppingBag },
  { label: "Payment Records", href: "/dashboard/admin?tab=payments", icon: BadgeDollarSign },
  { label: "Settings", href: "/dashboard/admin?tab=settings", icon: Settings },
];

export function normalizeRole(role?: string | null): "user" | "vendor" | "admin" {
  if (role === "vendor" || role === "admin") return role;
  return "user";
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string; premium?: boolean }
    | undefined;
  const role = normalizeRole(user?.role);

  useEffect(() => {
    if (!isPending && !user) router.replace("/sign-in?callbackUrl=/dashboard");
  }, [isPending, user, router]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close mobile drawer on navigation
  useEffect(() => setMobileOpen(false), [pathname]);

  const handleLogout = async () => {
    await signOut();
    router.replace("/");
    router.refresh();
  };

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffaf3] dark:bg-stone-950">
        <div className="space-y-4 text-center">
          <div className="mx-auto size-12 animate-spin rounded-full border-4 border-orange-200 border-t-red-600" />
          <p className="text-sm font-medium text-stone-500">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  const nav = role === "admin" ? ADMIN_NAV : role === "vendor" ? VENDOR_NAV : USER_NAV;
  const getTab = () =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("tab")
      : null;

  const isNavActive = (href: string) => {
    const [path, query] = href.split("?");
    if (query) {
      const want = new URLSearchParams(query).get("tab");
      const current = getTab();
      return pathname === path && (current || (want === "users" ? "overview" : want)) === want;
    }
    return pathname === path;
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-orange-200">
          <Pizza size={24} />
        </span>
        <span className="text-lg font-extrabold text-stone-900 dark:text-white">
          Pizza<span className="text-red-600">-House</span>
        </span>
      </Link>

      <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl bg-orange-50 p-3 dark:bg-stone-800">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="size-11 rounded-full object-cover" />
        ) : (
          <span className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-bold text-white">
            {(user.name || "U").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-stone-900 dark:text-white">{user.name}</p>
          <p className="truncate text-xs text-stone-400">{user.email}</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {role === "user" ? "Customer" : role}
            {role === "vendor" && user.premium ? " · Premium" : ""}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md shadow-orange-200"
                  : "text-stone-600 hover:bg-orange-50 hover:text-red-600 dark:text-stone-300 dark:hover:bg-stone-800"
              }`}
            >
              <Icon size={18} /> {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-orange-100 px-3 py-4 dark:border-stone-800">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-orange-50 hover:text-red-600 dark:text-stone-300 dark:hover:bg-stone-800">
          <Home size={18} /> Back to Home
        </Link>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-stone-800">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#fffaf3] dark:bg-stone-950">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-orange-100 bg-white lg:block dark:border-stone-800 dark:bg-stone-900">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl dark:bg-stone-900">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-orange-100 bg-[#fffaf3]/95 px-4 py-3 backdrop-blur sm:px-6 dark:border-stone-800 dark:bg-stone-950/95">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-xl p-2 text-stone-700 hover:bg-orange-50 lg:hidden dark:text-stone-200 dark:hover:bg-stone-800">
              <Menu size={22} />
            </button>
            <h1 className="text-base font-extrabold capitalize text-stone-900 sm:text-lg dark:text-white">
              {role === "admin" ? "Admin Dashboard" : role === "vendor" ? "Vendor Dashboard" : "My Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" className="size-10 rounded-full object-cover" />
            ) : (
              <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-bold text-white">
                {(user.name || "U").charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
