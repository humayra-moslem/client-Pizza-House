"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Menu, Pizza, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname?.startsWith("/dashboard")) return null;

  const user = session?.user as
    | { name?: string; email?: string; image?: string | null; role?: string }
    | undefined;
  const role = user?.role === "customer" ? "user" : user?.role || "user";

  const handleLogout = async () => {
    await signOut();
    setMenuOpen(false);
    router.replace("/");
    router.refresh();
  };

  const links = [
    { label: "Home", href: "/" },
    { label: "Browse Pizza", href: "/browse" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100 bg-[#fffaf3]/95 backdrop-blur dark:border-stone-800 dark:bg-stone-950/95">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-orange-200">
            <Pizza size={24} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-stone-900 dark:text-white">
            Pizza<span className="text-red-600">-House</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-stone-600 transition hover:bg-orange-50 hover:text-red-600 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <span className="text-sm text-stone-400">Loading…</span>
          ) : !user ? (
            <>
              <Link href="/sign-in" className="text-sm font-semibold text-stone-600 hover:text-red-600 dark:text-stone-200">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full p-1 transition hover:bg-orange-50 dark:hover:bg-stone-800"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="size-10 rounded-full object-cover" />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 font-bold text-white">
                    {(user.name || "U").charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden text-left xl:block">
                  <span className="block max-w-32 truncate text-sm font-bold text-stone-900 dark:text-white">{user.name}</span>
                  <span className="block max-w-32 truncate text-xs text-stone-400">{user.email}</span>
                </span>
                <ChevronDown size={16} className="text-stone-500" />
              </button>
              {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-orange-100 bg-white p-2 shadow-xl dark:border-stone-700 dark:bg-stone-900">
                  <div className="border-b border-stone-100 px-3 py-2 dark:border-stone-800">
                    <p className="truncate text-sm font-bold text-stone-900 dark:text-white">{user.name}</p>
                    <p className="truncate text-xs text-stone-400">{user.email} · {role}</p>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-orange-50 hover:text-red-600 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    <LayoutDashboard size={17} /> My Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-stone-800"
                  >
                    <LogOut size={17} /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-xl p-2 text-stone-800 hover:bg-orange-50 dark:text-white dark:hover:bg-stone-800"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-orange-100 bg-[#fffaf3] p-5 dark:border-stone-800 dark:bg-stone-950 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-semibold text-stone-700 hover:bg-orange-50 dark:text-stone-200 dark:hover:bg-stone-800">
                {l.label}
              </Link>
            ))}
            {!isPending && !user && (
              <>
                <Link href="/sign-in" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-stone-700 dark:text-stone-200">
                  <LogIn size={17} /> Login
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-3 py-3 text-center text-sm font-semibold text-white">
                  Sign Up
                </Link>
              </>
            )}
            {user && (
              <>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-stone-700 dark:text-stone-200">
                  <LayoutDashboard size={17} /> My Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600">
                  <LogOut size={17} /> Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
