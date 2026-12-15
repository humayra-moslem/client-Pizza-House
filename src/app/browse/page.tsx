"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Pizza, Search } from "lucide-react";
import Footer from "@/components/homepage/Footer";
import { ProductCard, ProductCardSkeleton } from "@/components/pizza/ProductCard";
import { apiGet } from "@/lib/api";
import { CATEGORIES, type Product } from "@/types/pizza";

function BrowseInner() {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset pagination when filters change
    setPage(1);
  }, [search, category, minPrice, maxPrice, sort]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show skeleton while fetching
    setLoading(true);
    setError("");
    const qs = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (search.trim()) qs.set("search", search.trim());
    if (category) qs.set("category", category);
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    apiGet<{ products: Product[]; total: number; pages: number }>(`/api/products?${qs}`)
      .then((d) => {
        if (cancelled) return;
        setProducts(d.products || []);
        setTotal(d.total || 0);
        setPages(d.pages || 1);
      })
      .catch((e) => { if (!cancelled) setError(e.message || "Failed to load pizzas"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [search, category, minPrice, maxPrice, sort, page]);

  const inputCls =
    "w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";

  return (
    <div>
      <section className="bg-gradient-to-r from-red-700 to-orange-500 py-14 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h1 className="flex items-center gap-3 text-4xl font-extrabold"><Pizza size={36} /> Browse Pizza</h1>
          <p className="mt-2 max-w-xl text-red-50/90">All approved pizzas from Pizza-House vendors. Search, filter by category or price, and order in seconds.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="grid gap-3 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900 md:grid-cols-5">
          <label className="relative md:col-span-2">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pizza name…" className={`${inputCls} pl-10`} />
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="flex gap-2">
            <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} type="number" min="0" placeholder="Min $" className={inputCls} />
            <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} type="number" min="0" placeholder="Max $" className={inputCls} />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={inputCls}>
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>

        <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">{total} pizza{total === 1 ? "" : "s"} found</p>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</div>
        )}

        {loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 && !error ? (
          <div className="mt-6 rounded-3xl border border-dashed border-orange-200 px-6 py-16 text-center dark:border-stone-700">
            <Pizza className="mx-auto text-orange-300" size={44} />
            <p className="mt-3 text-lg font-bold text-stone-800 dark:text-white">No pizzas match your filters</p>
            <p className="text-sm text-stone-500">Try a different search or category.</p>
            <button type="button" onClick={() => { setSearch(""); setCategory(""); setMinPrice(""); setMaxPrice(""); }} className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {pages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Prev</button>
            <span className="text-sm font-medium text-stone-600 dark:text-stone-300">Page {page} of {pages}</span>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40 dark:border-stone-700 dark:bg-stone-900">Next</button>
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-5 py-16 text-center text-stone-400">Loading pizzas…</div>}>
      <BrowseInner />
    </Suspense>
  );
}
