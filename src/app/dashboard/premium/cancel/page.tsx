import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PremiumCancelPage() {
  return (
    <div className="mx-auto max-w-lg py-10 text-center">
      <div className="rounded-[2rem] border border-orange-100 bg-white p-8 shadow-xl shadow-orange-100 sm:p-10 dark:border-stone-800 dark:bg-stone-900 dark:shadow-none">
        <XCircle size={56} className="mx-auto text-red-500" />
        <h2 className="mt-5 text-2xl font-extrabold text-stone-900 dark:text-white">Payment cancelled</h2>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          No charge was made and your account remains on the standard plan. You can upgrade anytime — Premium is a one-time lifetime payment.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/premium" className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90">
            Try Again
          </Link>
          <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-orange-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
