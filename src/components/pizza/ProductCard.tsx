import Link from "next/link";
import Image from "next/image";
import { Store } from "lucide-react";
import type { Product } from "@/types/pizza";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product._id}`}
      className="group overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-orange-50 dark:bg-stone-800">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-105"
          unoptimized
        />
        <span className="absolute left-3 top-3 rounded-full bg-red-600/90 px-3 py-1 text-xs font-semibold text-white">
          {product.category}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-extrabold text-red-600 shadow">
          ${Number(product.price).toFixed(2)}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-stone-900 group-hover:text-red-600 dark:text-white">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{product.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-stone-400">
          <Store size={14} /> {product.vendorName || "Pizza-House Vendor"}
        </p>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-orange-100 bg-white dark:border-stone-800 dark:bg-stone-900">
      <div className="aspect-[4/3] animate-pulse bg-orange-100 dark:bg-stone-800" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
        <div className="h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
      </div>
    </div>
  );
}
