
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, PawPrint } from "lucide-react";

import { updateUser, useSession } from "@/lib/auth-client";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/sign-in?callbackUrl=/profile");
      return;
    }

  }, [isPending, router, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setIsSaving(true);
    setIsSaved(false);
    setMessage("");
    setError("");

    try {
      const result = await updateUser({
        name: (formData.get("name") as string).trim(),
        image: ((formData.get("image") as string) || "").trim() || undefined,
      });

      if (result.error) {
        setError(result.error.message || "Unable to update your profile.");
        return;
      }

      setMessage("Profile updated successfully.");
      setIsSaved(true);
    } catch {
      setError("Unable to update your profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-[#f27d52]" aria-label="Loading profile" />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-12 sm:py-16">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#fff0e9] text-[#f27d52]">
          <PawPrint size={28} aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold text-[#293241]">Your profile</h1>
        <p className="mt-2 text-[#6b7280]">Update your account information.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-200/40 sm:p-9"
      >
        <div>
          <label htmlFor="profile-name" className="mb-2 block text-sm font-semibold text-[#293241]">
            Name
          </label>
          <input
            id="profile-name"
            name="name"
            defaultValue={session.user.name ?? ""}
            onChange={() => setIsSaved(false)}
            required
            className="h-11 w-full rounded-xl border border-stone-200 bg-[#fffdf9] px-3.5 text-sm outline-none focus:border-[#f27d52] focus:ring-3 focus:ring-orange-100"
          />
        </div>

        <div>
          <label htmlFor="profile-email" className="mb-2 block text-sm font-semibold text-[#293241]">
            Email
          </label>
          <input
            id="profile-email"
            value={session.user.email}
            readOnly
            className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm text-stone-500"
          />
          <p className="mt-1.5 text-xs text-stone-400">Email changes require verification.</p>
        </div>

        <div>
          <label htmlFor="profile-image" className="mb-2 block text-sm font-semibold text-[#293241]">
            Profile image URL
          </label>
          <input
            id="profile-image"
            name="image"
            type="url"
            defaultValue={session.user.image ?? ""}
            onChange={() => setIsSaved(false)}
            placeholder="https://example.com/avatar.jpg"
            className="h-11 w-full rounded-xl border border-stone-200 bg-[#fffdf9] px-3.5 text-sm outline-none focus:border-[#f27d52] focus:ring-3 focus:ring-orange-100"
          />
        </div>

        {message && (
          <p className="flex items-center gap-2 text-sm text-emerald-600">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            {message}
          </p>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-xl bg-[#f27d52] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e46238] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : isSaved ? "Done" : "Save changes"}
        </button>
      </form>
    </main>
  );
}
