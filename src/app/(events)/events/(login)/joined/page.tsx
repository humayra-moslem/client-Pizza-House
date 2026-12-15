"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Mail, UserRound } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import type { JoinedEvent } from "@/types/JoinedEvent";

export default function JoinedEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [joinedEvents, setJoinedEvents] = useState<JoinedEvent[] | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/sign-in?callbackUrl=/events/joined");
      return;
    }
    if (!session?.user) return;
    let cancelled = false;
    (async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/joined?email=${encodeURIComponent(session.user.email)}`,
        { cache: "no-store" }
      );
      if (!cancelled) setJoinedEvents(res.ok ? await res.json() : []);
    })();
    return () => { cancelled = true; };
  }, [isPending, session, router]);

  if (isPending || joinedEvents === null) {
    return <main className="mx-auto max-w-7xl px-5 py-16 text-center text-stone-400">Loading your joined events…</main>;
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:py-12">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#f27d52]">Your community schedule</p>
        <h1 className="mt-2 text-3xl font-bold text-[#293241] sm:text-4xl">My Joined Events</h1>
        <p className="mt-3 text-[#687382]">Keep track of the events you are joining with StayCare.</p>
      </div>
      {joinedEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center dark:bg-stone-900">
          <CalendarDays className="mx-auto size-10 text-[#f27d52]" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold text-[#293241] dark:text-white">No joined events yet</h2>
          <p className="mt-2 text-[#687382]">Browse upcoming events and find a cause you care about.</p>
          <Link href="/events" className="mt-6 inline-flex rounded-xl bg-[#f27d52] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e46238]">
            Browse events
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {joinedEvents.map((event) => (
            <div key={event._id} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-stone-700 dark:bg-stone-900">
              <div className="flex items-start justify-between gap-4">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Joined</span>
                <CheckCircle2 className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-[#293241] dark:text-white">{event.eventTitle}</h2>
              <div className="mt-5 space-y-3 border-t border-stone-100 pt-4 text-sm text-[#687382] dark:border-stone-800">
                <p className="flex items-center gap-2"><UserRound className="size-4 text-[#f27d52]" />{event.userName}</p>
                <p className="flex items-center gap-2 truncate"><Mail className="size-4 shrink-0 text-[#f27d52]" />{event.userEmail}</p>
                <p className="flex items-center gap-2"><CalendarDays className="size-4 text-[#f27d52]" />Joined on {new Date(event.joinedAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
