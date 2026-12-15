"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowLeft, Minus, Plus, ShoppingBag, Store } from "lucide-react";
import Swal from "sweetalert2";
import Footer from "@/components/homepage/Footer";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { Product } from "@/types/pizza";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    apiGet<Product>(`/api/products/${id}`)
      .then(setProduct)
      .catch((e) => setError(e.message || "Product not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const placeOrder = async () => {
    if (!session?.user) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/products/${id}`)}`);
      return;
    }
    setOrdering(true);
    try {
      await apiPost("/api/orders", { productId: id, quantity: qty });
      await Swal.fire({
        icon: "success",
        title: "Order placed!",
        text: "Demo checkout — no payment was taken. The vendor will confirm your order.",
        confirmButtonColor: "#dc2626",
      });
      router.push("/dashboard/orders");
    } catch (e) {
      await Swal.fire({
        icon: "error",
        title: "Could not place order",
        text: e instanceof ApiError ? e.message : "Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
            <div className="h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
            <div className="h-12 w-1/2 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="text-xl font-bold text-stone-900 dark:text-white">{error || "Pizza not found"}</p>
        <Link href="/browse" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <ArrowLeft size={16} /> Back to Browse Pizza
        </Link>
      </div>
    );
  }

  const total = (Number(product.price) * qty).toFixed(2);

  return (
    <div>
      <section className="mx-auto max-w-6xl px-5 py-10 lg:px-8">
        <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700">
          <ArrowLeft size={16} /> Browse Pizza
        </Link>
        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-orange-50 shadow-md dark:bg-stone-800">
            <Image src={product.image} alt={product.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" unoptimized />
            <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">{product.category}</span>
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-stone-900 dark:text-white">{product.name}</h1>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-stone-500 dark:text-stone-400">
              <Store size={16} /> by <span className="font-semibold text-stone-700 dark:text-stone-200">{product.vendorName || "Pizza-House Vendor"}</span>
            </p>
            <p className="mt-5 leading-7 text-stone-600 dark:text-stone-300">{product.description}</p>
            <p className="mt-6 text-3xl font-extrabold text-red-600">${Number(product.price).toFixed(2)}</p>

            <div className="mt-8 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
              <p className="text-sm font-bold text-stone-900 dark:text-white">How many?</p>
              <div className="mt-3 flex items-center gap-4">
                <div className="inline-flex items-center rounded-xl border border-orange-200 dark:border-stone-700">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3.5 py-2.5 text-stone-600 hover:text-red-600 dark:text-stone-300"><Minus size={16} /></button>
                  <span className="w-8 text-center font-bold">{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))} className="px-3.5 py-2.5 text-stone-600 hover:text-red-600 dark:text-stone-300"><Plus size={16} /></button>
                </div>
                <p className="text-sm text-stone-500">Total: <span className="text-base font-extrabold text-stone-900 dark:text-white">${total}</span></p>
              </div>
              <button
                type="button"
                onClick={placeOrder}
                disabled={ordering}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-orange-500 py-3.5 font-bold text-white shadow transition hover:opacity-90 disabled:opacity-60"
              >
                <ShoppingBag size={18} /> {ordering ? "Placing order…" : "Order Now — Demo Payment"}
              </button>
              <p className="mt-3 text-center text-xs text-stone-400">Demo checkout: no real payment is taken. The vendor confirms your order after you place it.</p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
