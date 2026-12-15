"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, RefreshCw, X } from "lucide-react";
import { uploadImage } from "@/lib/api";
import { CATEGORIES } from "@/types/pizza";
import { ErrorBanner, btnPrimary, cardCls, inputCls } from "./ui";

export interface ProductFormValues {
  name: string;
  description: string;
  price: string;
  category: string;
  image: string;
}

export function ProductForm({
  initial,
  submitLabel,
  busy,
  onSubmit,
}: {
  initial?: Partial<ProductFormValues>;
  submitLabel: string;
  busy: boolean;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<ProductFormValues>({
    name: initial?.name || "",
    description: initial?.description || "",
    price: initial?.price || "",
    category: initial?.category || CATEGORIES[0],
    image: initial?.image || "",
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof ProductFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const handleImage = async (file?: File) => {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Please choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setValues((v) => ({ ...v, image: url }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!values.image) {
      setError("Please add a product image.");
      return;
    }
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    }
  };

  return (
    <form onSubmit={submit} className={`${cardCls} space-y-5`}>
      {error && <ErrorBanner message={error} />}

      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Product name</label>
        <input required value={values.name} onChange={set("name")} placeholder="e.g. Classic Pepperoni Feast" className={inputCls} />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Description</label>
        <textarea required rows={4} value={values.description} onChange={set("description")} placeholder="Tell customers what makes this pizza great…" className={inputCls} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Price ($)</label>
          <input required type="number" min="0.01" step="0.01" value={values.price} onChange={set("price")} placeholder="12.99" className={inputCls} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Category</label>
          <select value={values.category} onChange={set("category")} className={inputCls}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Product image</label>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
        {values.image ? (
          <div className="space-y-3">
            <div className="relative aspect-[16/8] overflow-hidden rounded-2xl bg-orange-50 dark:bg-stone-800">
              <Image src={values.image} alt="Product preview" fill sizes="(max-width: 768px) 100vw, 60vw" className="object-cover" unoptimized />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-orange-100 dark:bg-stone-800 dark:text-red-300">
                <RefreshCw size={15} /> Change image
              </button>
              <button type="button" onClick={() => setValues((v) => ({ ...v, image: "" }))} className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100">
                <X size={15} /> Remove
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-orange-300 px-4 py-8 text-sm font-semibold text-stone-500 transition hover:border-red-400 hover:text-red-600 disabled:opacity-60 dark:border-stone-600 dark:text-stone-300">
            {uploading ? <Loader2 size={24} className="animate-spin" /> : <ImagePlus size={24} />}
            {uploading ? "Uploading image…" : "Upload product image"}
            <span className="text-xs font-normal text-stone-400">JPG, PNG, WebP or GIF · max 5 MB</span>
          </button>
        )}
      </div>

      <button type="submit" disabled={busy || uploading} className={btnPrimary}>
        {(busy || uploading) && <Loader2 size={16} className="animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
