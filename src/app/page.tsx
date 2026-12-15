"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, Flame, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
import Footer from "@/components/homepage/Footer";
import { ProductCard, ProductCardSkeleton } from "@/components/pizza/ProductCard";
import { apiGet } from "@/lib/api";
import { CATEGORIES, type Product } from "@/types/pizza";

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<{ products: Product[] }>("/api/products?limit=6&sort=newest")
      .then((d) => setFeatured(d.products || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-orange-500 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-orange-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-0 size-72 rounded-full bg-red-900/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide backdrop-blur">
            <Flame size={14} /> Wood-fired · Fresh daily
          </span>
          <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Hot, fresh pizza from local vendors you trust.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-red-50/90">
            Browse hand-tossed Pepperoni, Margherita, Sicilian and more — every pizza is approved by our team before it reaches you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/browse" className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold text-red-700 shadow-lg transition hover:bg-orange-50">
              Browse Pizza <ArrowRight size={18} />
            </Link>
            <Link href="/browse" className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/60 px-6 py-3.5 font-bold text-white transition hover:bg-white/10">
              <ShoppingBag size={18} /> Order Now
            </Link>
          </div>
          <div className="mt-12 grid max-w-2xl grid-cols-3 gap-4 text-center">
            {[
              { icon: Clock3, top: "30 min", bottom: "Avg. prep time" },
              { icon: ShieldCheck, top: "Approved", bottom: "Every product" },
              { icon: Truck, top: "Hot delivery", bottom: "Oven to door" },
            ].map(({ icon: Icon, top, bottom }) => (
              <div key={top} className="rounded-2xl bg-white/10 px-3 py-4 backdrop-blur">
                <Icon className="mx-auto" size={20} />
                <p className="mt-2 text-sm font-extrabold sm:text-base">{top}</p>
                <p className="text-xs text-red-100/80">{bottom}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-red-600">Categories</p>
            <h2 className="mt-1 text-3xl font-extrabold text-stone-900 dark:text-white">What are you craving?</h2>
          </div>
          <Link href="/browse" className="hidden shrink-0 items-center gap-1 text-sm font-bold text-red-600 hover:text-red-700 sm:inline-flex">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/browse?category=${encodeURIComponent(cat)}`}
              className="group rounded-3xl border border-orange-100 bg-gradient-to-br from-white to-orange-50 p-5 transition hover:-translate-y-1 hover:border-red-200 hover:shadow-lg dark:border-stone-800 dark:from-stone-900 dark:to-stone-900"
            >
              <Sparkles className="text-orange-500 transition group-hover:text-red-600" size={26} />
              <p className="mt-3 font-bold text-stone-900 group-hover:text-red-600 dark:text-white">{cat}</p>
              <p className="text-xs text-stone-400">Fresh &amp; approved</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="bg-white/60 py-16 dark:bg-stone-900/50">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-wider text-red-600">Popular right now</p>
          <h2 className="mt-1 text-3xl font-extrabold text-stone-900 dark:text-white">Featured pizzas</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : featured.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          {!loading && featured.length === 0 && (
            <div className="mt-8 rounded-3xl border border-dashed border-orange-200 bg-orange-50/50 px-6 py-14 text-center dark:border-stone-700 dark:bg-stone-900">
              <p className="text-lg font-bold text-stone-800 dark:text-white">No approved pizzas yet</p>
              <p className="mt-1 text-sm text-stone-500">Vendors are oven-ready — check back shortly, or become our first vendor.</p>
              <Link href="/register" className="mt-5 inline-flex rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                Become a Vendor
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Vendor CTA */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-r from-red-700 to-orange-500 px-6 py-12 text-white sm:px-12">
          <h2 className="text-3xl font-extrabold">Sell your pizza on Pizza-House</h2>
          <p className="mt-3 max-w-xl text-red-50/90">
            Register as a vendor, unlock Premium with a one-time payment, and start listing products for thousands of hungry customers.
          </p>
          <Link href="/register" className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-bold text-red-700 transition hover:bg-orange-50">
            Start Selling <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
