import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronLeft, MapPin, PawPrint } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { IEvent } from "@/types/Event";

import JoinEventButton from "../_components/JoinEventButton";

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/${id}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <PawPrint className="mx-auto size-12 text-[#f27d52]" aria-hidden="true" />
        <h1 className="mt-5 text-3xl font-bold text-[#293241]">Event not found</h1>
        <p className="mt-3 text-[#687382]">
          This event may have been removed or is no longer available.
        </p>
        <Link
          href="/events"
          className="mt-7 inline-flex rounded-xl bg-[#f27d52] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e46238]"
        >
          Browse upcoming events
        </Link>
      </main>
    );
  }

  const event: IEvent = await response.json();
  const eventDate = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12 lg:px-8">
      <Link
        href="/events"
        className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#687382] transition hover:text-[#e46238]"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back to upcoming events
      </Link>

      <article className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl shadow-stone-200/40">
        <div className="relative h-64 bg-[#fff0e9] sm:h-80 lg:h-104">
          {event.thumbnailUrl ? (
            <Image
              src={event.thumbnailUrl}
              alt={event.title}
              fill
              unoptimized
              priority
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#d77b5c]">
              <PawPrint className="size-16" strokeWidth={1.5} aria-hidden="true" />
            </div>
          )}
          <Badge className="absolute left-5 top-5 border-0 bg-white/95 px-3 py-1.5 text-[#e46238] shadow-sm hover:bg-white sm:left-8 sm:top-8">
            {event.type}
          </Badge>
        </div>

        <div className="grid gap-10 p-6 sm:p-9 lg:grid-cols-[1fr_20rem] lg:p-12">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#293241] sm:text-4xl">
              {event.title}
            </h1>
            <p className="mt-5 whitespace-pre-line text-base leading-8 text-[#687382]">
              {event.description}
            </p>

            <div className="mt-8 grid gap-4 border-t border-stone-100 pt-7 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-5 shrink-0 text-[#f27d52]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Date</p>
                  <p className="mt-1 font-medium text-[#293241]">{eventDate}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-[#f27d52]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Location</p>
                  <p className="mt-1 font-medium text-[#293241]">{event.location}</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-2xl bg-[#fff8f3] p-6">
            <h2 className="text-lg font-bold text-[#293241]">Be part of it</h2>
            <p className="mt-2 text-sm leading-6 text-[#687382]">
              Join this event and connect with people who care about animal welfare.
            </p>
            <JoinEventButton eventId={event._id} />
          </aside>
        </div>
      </article>
    </main>
  );
}
