"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Crown } from "lucide-react";
import Swal from "sweetalert2";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/components/dashboard/DashboardShell";
import { ProductForm, type ProductFormValues } from "@/components/dashboard/ProductForm";
import { ErrorBanner } from "@/components/dashboard/ui";
import type { AppUser } from "@/types/pizza";

export default function AddProductPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [me, setMe] = useState<AppUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);

  useEffect(() => {
    apiGet<AppUser>("/api/me").then(setMe).catch(() => setMe(null));
  }, []);

  const premium = me?.premium === true;

  const submit = async (v: ProductFormValues) => {
    setBusy(true);
    try {
      await apiPost("/api/products", {
        name: v.name,
        description: v.description,
        price: Number(v.price),
        category: v.category,
        image: v.image,
      });
      await Swal.fire({
        icon: "success",
        title: "Product submitted!",
        text: "Your pizza is pending admin approval and will appear publicly once approved.",
        confirmButtonColor: "#dc2626",
      });
      router.push("/dashboard/products");
    } finally {
      setBusy(false);
    }
  };

  if (session?.user && role !== "vendor") {
    return <ErrorBanner message="Only vendor accounts can add products." />;
  }

  if (me && !premium) {
    return (
      <div className="space-y-5">
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">Add Product</h2>
        <div className="rounded-[2rem] bg-gradient-to-br from-red-700 to-orange-500 p-8 text-center text-white sm:p-12">
          <Crown className="mx-auto" size={44} />
          <h3 className="mt-4 text-2xl font-extrabold">Premium required</h3>
          <p className="mx-auto mt-2 max-w-md text-red-50/90">
            Creating products is unlocked with a one-time lifetime Premium payment. No monthly fees, ever.
          </p>
          <Link href="/dashboard/premium" className="mt-6 inline-flex rounded-2xl bg-white px-6 py-3 font-bold text-red-700 transition hover:bg-orange-50">
            View Premium &amp; Upgrade
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">Add Product</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          New products start as <span className="font-bold text-amber-600">pending</span> and go public after admin approval.
        </p>
      </div>
      {error && <ErrorBanner message={error} />}
      <ProductForm
        submitLabel="Submit for Approval"
        busy={busy}
        onSubmit={async (v) => {
          try {
            await submit(v);
          } catch (e) {
            if (e instanceof ApiError && e.code === "PREMIUM_REQUIRED") {
              setError("Premium is required to create products.");
              router.push("/dashboard/premium");
              return;
            }
            throw e;
          }
        }}
      />
      {!premium && me === null && (
        <p className="text-xs text-stone-400">
          Checking your Premium status from the server… If creation is blocked, you will be sent to the upgrade page.
        </p>
      )}
    </div>
  );
}
