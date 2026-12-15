"use client";

import { FormEvent, useEffect, useState } from "react";
import { CalendarDays, Loader2, MapPin, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { toast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";
import { IEvent } from "@/types/Event";

const apiUrl = process.env.NEXT_PUBLIC_SERVER_BASE_URL;
type EventForm = Pick<
  IEvent,
  "title" | "description" | "type" | "date" | "location" | "thumbnailUrl"
>;
const emptyForm: EventForm = {
  title: "",
  description: "",
  type: "",
  date: "",
  location: "",
  thumbnailUrl: "",
};

export default function ManageEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<IEvent | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/sign-in?callbackUrl=/events/manage");
      return;
    }
    const user = session.user;

    async function loadEvents() {
      try {
        const query = new URLSearchParams({
          ownerId: user.id,
          ownerEmail: user.email,
        });
        const response = await fetch(`${apiUrl}/events/mine?${query}`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Unable to load your events");
        setEvents(await response.json());
      } catch {
        toast.add({
          title: "Couldn’t load events",
          description: "Please try again in a moment.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    }
    void loadEvents();
  }, [isPending, router, session]);

  function startEditing(event: IEvent) {
    setEditing(event);
    toast.add({
      title: "Editing event",
      description: `Update the details for ${event.title}.`,
      type: "info",
    });
    setForm({
      title: event.title,
      description: event.description,
      type: event.type,
      date: event.date.slice(0, 10),
      location: event.location,
      thumbnailUrl: event.thumbnailUrl ?? "",
    });
  }

  function setField(field: keyof EventForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !session?.user) return;
    setSaving(true);
    try {
      const response = await fetch(`${apiUrl}/events/${editing._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ownerId: session.user.id,
          ownerEmail: session.user.email,
        }),
      });
      if (!response.ok)
        throw new Error(
          (await response.json().catch(() => null))?.message ??
            "Unable to update event",
        );
      const updated: IEvent = await response.json();
      setEvents((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
      setEditing(null);
      toast.add({
        title: "Event updated",
        description: "Your event changes have been saved.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Couldn’t update event",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(event: IEvent) {
    if (!session?.user || !window.confirm(`Delete “${event.title}”?`)) return;
    setDeleting(event._id);
    try {
      const response = await fetch(`${apiUrl}/events/${event._id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerId: session.user.id,
          ownerEmail: session.user.email,
        }),
      });
      if (!response.ok)
        throw new Error(
          (await response.json().catch(() => null))?.message ??
            "Unable to delete event",
        );
      setEvents((current) => current.filter((item) => item._id !== event._id));
      toast.add({
        title: "Event deleted",
        description: "The event has been removed.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title: "Couldn’t delete event",
        description:
          error instanceof Error ? error.message : "Please try again.",
        type: "error",
      });
    } finally {
      setDeleting(null);
    }
  }

  if (isPending || (!session?.user && loading)) return <Loading />;

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:py-12">
      <p className="text-sm font-semibold uppercase tracking-wider text-[#f27d52]">
        Event dashboard
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#293241] sm:text-4xl">
        Manage your events
      </h1>
      <p className="mt-3 text-[#687382]">
        Update or remove events you created for the StayCare community.
      </p>

      {loading ? (
        <Loading />
      ) : events.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
          <CalendarDays
            className="mx-auto size-10 text-[#f27d52]"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-semibold text-[#293241]">
            You have not created any events yet
          </h2>
          <p className="mt-2 text-[#687382]">
            Create an event to start bringing your community together.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <article
              key={event._id}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold text-[#293241]">
                {event.title}
              </h2>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#687382]">
                {event.description}
              </p>
              <div className="mt-5 space-y-3 border-t border-stone-100 pt-4 text-sm text-[#687382]">
                <p className="flex items-center gap-2">
                  <CalendarDays
                    className="size-4 text-[#f27d52]"
                    aria-hidden="true"
                  />
                  {new Date(event.date).toLocaleDateString()}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin
                    className="size-4 text-[#f27d52]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{event.location}</span>
                </p>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => startEditing(event)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-[#293241] hover:border-[#f27d52] hover:text-[#e46238]"
                >
                  <Pencil className="size-4" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void deleteEvent(event)}
                  disabled={deleting === event._id}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-60"
                >
                  {deleting === event._id ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Trash2 className="size-4" aria-hidden="true" />
                  )}
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 px-5 py-10">
          <form
            onSubmit={saveEvent}
            className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-[#f27d52]">
                  Edit event
                </p>
                <h2 className="mt-1 text-2xl font-bold text-[#293241]">
                  Update event details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-stone-500 hover:bg-stone-100"
              >
                Cancel
              </button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {(
                ["title", "type", "date", "location", "thumbnailUrl"] as const
              ).map((field) => (
                <label
                  key={field}
                  className="text-sm font-semibold capitalize text-[#293241]"
                >
                  {field === "thumbnailUrl" ? "Thumbnail URL" : field}
                  <input
                    type={
                      field === "date"
                        ? "date"
                        : field === "thumbnailUrl"
                          ? "url"
                          : "text"
                    }
                    value={form[field] ?? ""}
                    onChange={(event) => setField(field, event.target.value)}
                    required={field !== "thumbnailUrl"}
                    className="mt-2 h-11 w-full rounded-xl border border-stone-200 px-3.5 font-normal outline-none focus:border-[#f27d52] focus:ring-3 focus:ring-orange-100"
                  />
                </label>
              ))}
              <label className="text-sm font-semibold text-[#293241] sm:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setField("description", event.target.value)
                  }
                  required
                  rows={5}
                  className="mt-2 w-full rounded-xl border border-stone-200 px-3.5 py-3 font-normal outline-none focus:border-[#f27d52] focus:ring-3 focus:ring-orange-100"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f27d52] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e46238] disabled:opacity-60"
            >
              {saving && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}

function Loading() {
  return (
    <main className="flex min-h-80 items-center justify-center">
      <Loader2
        className="size-8 animate-spin text-[#f27d52]"
        aria-label="Loading"
      />
    </main>
  );
}
