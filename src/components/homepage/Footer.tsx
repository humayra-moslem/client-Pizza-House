import Link from "next/link";
import { Pizza } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-orange-100 bg-[#fffaf3] px-5 py-12 dark:border-stone-800 dark:bg-stone-950 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:justify-between">
        <div className="max-w-xs">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
              <Pizza size={24} />
            </span>
            <span className="text-xl font-extrabold text-stone-900 dark:text-white">
              Pizza<span className="text-red-600">-House</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-stone-500 dark:text-stone-400">
            Fresh, hand-tossed pizzas from trusted local vendors. Order in minutes, delivered hot.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-16 gap-y-8 text-sm sm:grid-cols-3">
          <div>
            <p className="mb-3 font-bold text-stone-900 dark:text-white">Explore</p>
            <div className="flex flex-col gap-2 text-stone-500 dark:text-stone-400">
              <Link href="/browse" className="hover:text-red-600">Browse Pizza</Link>
              <Link href="/" className="hover:text-red-600">Home</Link>
            </div>
          </div>
          <div>
            <p className="mb-3 font-bold text-stone-900 dark:text-white">Account</p>
            <div className="flex flex-col gap-2 text-stone-500 dark:text-stone-400">
              <Link href="/sign-in" className="hover:text-red-600">Login</Link>
              <Link href="/register" className="hover:text-red-600">Sign Up</Link>
              <Link href="/dashboard" className="hover:text-red-600">Dashboard</Link>
            </div>
          </div>
          <div>
            <p className="mb-3 font-bold text-stone-900 dark:text-white">Vendors</p>
            <div className="flex flex-col gap-2 text-stone-500 dark:text-stone-400">
              <Link href="/register" className="hover:text-red-600">Become a Vendor</Link>
              <Link href="/dashboard/premium" className="hover:text-red-600">Vendor Premium</Link>
            </div>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-orange-100 pt-6 text-center text-xs text-stone-400 dark:border-stone-800">
        © {new Date().getFullYear()} Pizza-House. All rights reserved.
      </p>
    </footer>
  );
}
