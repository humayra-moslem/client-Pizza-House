"use client";

import { useEffect, useRef, useState } from "react";
import { Crown, ImagePlus, Loader2, RefreshCw, ShieldCheck, X } from "lucide-react";
import Swal from "sweetalert2";
import { updateUser, useSession } from "@/lib/auth-client";
import { apiGet, uploadImage } from "@/lib/api";
import { normalizeRole } from "@/components/dashboard/DashboardShell";
import { ErrorBanner, btnPrimary, cardCls } from "@/components/dashboard/ui";
import type { AppUser } from "@/types/pizza";

export default function ProfileSettingsPage() {
  const { data: session, refetch } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);
  const [me, setMe] = useState<AppUser | null>(null);
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<AppUser>("/api/me")
      .then((u) => {
        setMe(u);
        setName(u.name || "");
        setImageUrl(u.image || "");
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load profile"));
  }, []);

  const user = session?.user as { name?: string; email?: string } | undefined;
  const role = normalizeRole(me?.role || (session?.user as { role?: string } | undefined)?.role);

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
      setImageUrl(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await updateUser({ name, image: imageUrl || undefined });
      if (res?.error) throw new Error(res.error.message || "Failed to update profile");
      await refetch();
      setMe((prev) => (prev ? { ...prev, name, image: imageUrl || null } : prev));
      await Swal.fire({ icon: "success", title: "Profile updated", confirmButtonColor: "#dc2626" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">Profile Settings</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">Update your name and profile photo.</p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className={`${cardCls} flex flex-wrap items-center gap-4`}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="size-20 rounded-full object-cover" />
        ) : (
          <span className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-2xl font-bold text-white">
            {(me?.name || user?.name || "U").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-extrabold text-stone-900 dark:text-white">{me?.name || user?.name}</p>
          <p className="truncate text-sm text-stone-400">{me?.email || user?.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold uppercase text-white">
              <ShieldCheck size={13} /> {role === "user" ? "Customer" : role}
            </span>
            {role === "vendor" &&
              (me?.premium ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950">
                  <Crown size={13} /> Premium
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-1 text-xs font-bold text-stone-600 dark:bg-stone-700 dark:text-stone-300">
                  Not Premium
                </span>
              ))}
          </div>
        </div>
      </div>

      <form onSubmit={save} className={`${cardCls} space-y-5`}>
        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-xl border border-orange-200 px-3.5 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white" />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Profile image</label>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
          {imageUrl ? (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-orange-100 dark:bg-stone-800 dark:text-red-300">
                <RefreshCw size={15} /> Change image
              </button>
              <button type="button" onClick={() => setImageUrl("")} className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100">
                <X size={15} /> Remove
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-orange-300 px-4 py-6 text-sm font-semibold text-stone-500 transition hover:border-red-400 hover:text-red-600 disabled:opacity-60 dark:border-stone-600 dark:text-stone-300">
              {uploading ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
              {uploading ? "Uploading…" : "Upload a profile image"}
              <span className="text-xs font-normal text-stone-400">JPG, PNG, WebP or GIF · max 5 MB</span>
            </button>
          )}
        </div>

        <button type="submit" disabled={saving || uploading} className={btnPrimary}>
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving ? "Saving…" : "Save changes"}
        </button>
        <p className="text-xs text-stone-400">Role and Premium status are managed securely by Pizza-House and cannot be changed here.</p>
      </form>
    </div>
  );
}
