"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { apiGet, apiPatch } from "@/lib/api";
import { ProductForm, type ProductFormValues } from "@/components/dashboard/ProductForm";
import { ErrorBanner } from "@/components/dashboard/ui";
import type { Product } from "@/types/pizza";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiGet<Product>(`/api/products/${id}`)
      .then(setProduct)
      .catch((e) => setError(e.message || "Failed to load product"));
  }, [id]);

  const submit = async (v: ProductFormValues) => {
    setBusy(true);
    try {
      await apiPatch(`/api/products/${id}`, {
        name: v.name,
        description: v.description,
        price: Number(v.price),
        category: v.category,
        image: v.image,
      });
      await Swal.fire({
        icon: "success",
        title: "Product updated",
        text: "If you changed an approved product, it has been sent back for re-approval.",
        confirmButtonColor: "#dc2626",
      });
      router.push("/dashboard/products");
    } finally {
      setBusy(false);
    }
  };

  if (error) return <ErrorBanner message={error} />;
  if (!product) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-orange-100 dark:bg-stone-800" />
        <div className="h-64 animate-pulse rounded-3xl bg-orange-100 dark:bg-stone-800" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">Edit Product</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Editing an <span className="font-bold text-emerald-600">approved</span> product sends it back to{" "}
          <span className="font-bold text-amber-600">pending</span> for re-approval.
        </p>
      </div>
      <ProductForm
        initial={{
          name: product.name,
          description: product.description,
          price: String(product.price),
          category: product.category,
          image: product.image,
        }}
        submitLabel="Save Changes"
        busy={busy}
        onSubmit={submit}
      />
    </div>
  );
}
