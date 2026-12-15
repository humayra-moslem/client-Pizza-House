"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Lock, Mail, Pizza, RefreshCw, UserRound, X } from "lucide-react";
import Swal from "sweetalert2";
import { signUp } from "@/lib/auth-client";
import { uploadImage } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "vendor">("user");
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState("");

  const passwordRequirements = [
    { label: "At least one uppercase letter (A-Z)", valid: /[A-Z]/.test(password) },
    { label: "At least one lowercase letter (a-z)", valid: /[a-z]/.test(password) },
    { label: "Minimum 6 characters length", valid: password.length >= 6 },
  ];
  const isPasswordValid = passwordRequirements.every((i) => i.valid);

  const handleImage = async (file?: File) => {
    setImageError("");
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setImageError("Please choose a JPG, PNG, WebP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image must be smaller than 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
    } catch (e) {
      setImageError(e instanceof Error ? e.message : "Image upload failed. You can continue without a photo.");
      setImageUrl("");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPasswordValid) {
      await Swal.fire({ icon: "error", title: "Invalid Password!", text: "Please fulfill all password requirements.", confirmButtonColor: "#dc2626" });
      return;
    }
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      const result = await signUp.email({
        name: formData.get("name") as string,
        email: formData.get("email") as string,
        password,
        image: imageUrl || undefined,
        // role is a Better Auth additionalField (allowed: "user" | "vendor" only; enforced server-side)
        ...({ role } as Record<string, string>),
        callbackURL: "/dashboard",
      });
      if (result.error) {
        await Swal.fire({ icon: "error", title: "Registration Failed!", text: result.error.message || "Something went wrong.", confirmButtonColor: "#dc2626" });
        return;
      }
      await Swal.fire({
        icon: "success",
        title: "Welcome to Pizza-House!",
        text: role === "vendor" ? "Vendor account created. Upgrade to Premium (one-time) to start adding products." : "Account created successfully.",
        confirmButtonColor: "#dc2626",
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      await Swal.fire({ icon: "error", title: "Oops!", text: "Something went wrong. Please try again.", confirmButtonColor: "#dc2626" });
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-orange-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-stone-700 dark:bg-stone-900 dark:text-white";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffaf3] px-5 py-12 dark:bg-stone-950">
      <div className="w-full max-w-md rounded-3xl border border-orange-100 bg-white p-7 shadow-xl shadow-orange-100 sm:p-9 dark:border-stone-800 dark:bg-stone-900 dark:shadow-none">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-md shadow-orange-200">
            <Pizza size={30} />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">Join Pizza-House!</h1>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Create an account to order, or sell your own pizzas.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">I am a…</label>
            <div className="grid grid-cols-2 gap-2">
              {([
                { value: "user", label: "Customer" },
                { value: "vendor", label: "Vendor" },
              ] as const).map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => setRole(o.value)}
                  className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                    role === o.value
                      ? "border-red-500 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                      : "border-orange-200 text-stone-500 hover:border-orange-300 dark:border-stone-700 dark:text-stone-300"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            {role === "vendor" && (
              <p className="mt-2 rounded-xl bg-orange-50 px-3 py-2 text-xs text-orange-700 dark:bg-stone-800 dark:text-orange-300">
                Vendors unlock product creation with a one-time Premium payment after signup.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Full Name</label>
            <div className="relative">
              <UserRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="text" name="name" required placeholder="Enter your full name" className={inputCls} />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="email" name="email" required placeholder="Enter your email" className={inputCls} />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">
              Profile Image <span className="font-normal text-stone-400">(optional)</span>
            </label>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => handleImage(e.target.files?.[0])} />
            {imageUrl ? (
              <div className="flex items-center gap-4 rounded-2xl border border-orange-200 p-3 dark:border-stone-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt="Profile preview" className="size-16 rounded-full object-cover" />
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-orange-100 dark:bg-stone-800 dark:text-red-300">
                    <RefreshCw size={14} /> Change image
                  </button>
                  <button type="button" onClick={() => setImageUrl("")} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100">
                    <X size={14} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-orange-300 px-4 py-6 text-sm font-semibold text-stone-500 transition hover:border-red-400 hover:text-red-600 disabled:opacity-60 dark:border-stone-600 dark:text-stone-300"
              >
                {uploading ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
                {uploading ? "Uploading image…" : "Upload a profile image"}
                <span className="text-xs font-normal text-stone-400">JPG, PNG, WebP or GIF · max 5 MB</span>
              </button>
            )}
            {imageError && <p className="mt-2 text-xs font-medium text-red-600">{imageError}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-stone-800 dark:text-stone-200">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
              <input type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Create a password" className={inputCls} />
            </div>
            <div className="mt-3 space-y-2 rounded-xl bg-orange-50 p-3 dark:bg-stone-800">
              <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Password must contain:</p>
              {passwordRequirements.map((item) => (
                <p key={item.label} className={`flex items-center gap-2 text-xs ${item.valid ? "font-semibold text-green-600" : "text-stone-400"}`}>
                  <span className="font-bold">{item.valid ? "✓" : "○"}</span> {item.label}
                </p>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 py-3 font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? "Creating Account…" : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-stone-500 dark:text-stone-400">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-bold text-red-600 hover:text-red-700">Sign In</Link>
        </div>
      </div>
    </main>
  );
}
