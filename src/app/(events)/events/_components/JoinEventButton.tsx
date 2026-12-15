"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";

import { toast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";

export default function JoinEventButton({ eventId }: { eventId: string }) {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = useSession();
  const [isJoining, setIsJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);

  async function handleJoin() {
    if (isJoining || hasJoined || isSessionPending) return;

    if (!session?.user) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(`/events/${eventId}`)}`);
      return;
    }

    setIsJoining(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/events/${eventId}/join`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId,
            userId: session.user.id,
            userName: session.user.name,
            userEmail: session.user.email,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Unable to join this event");
      }

      setHasJoined(true);
      toast.add({
        title: "You’re in!",
        description: "You have joined this event successfully.",
        type: "success",
      });
      router.push("/events/joined");
      router.refresh();
    } catch {
      toast.add({
        title: "Couldn’t join the event",
        description: "Please try again in a moment.",
        type: "error",
      });
    } finally {
      setIsJoining(false);
    }
  }

  const isDisabled = isSessionPending || isJoining || hasJoined;

  return (
    <button
      type="button"
      onClick={handleJoin}
      disabled={isDisabled}
      className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f27d52] px-5 text-sm font-semibold text-white shadow-sm shadow-orange-200 transition hover:bg-[#e46238] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f27d52] disabled:cursor-not-allowed disabled:bg-emerald-600"
    >
      {isSessionPending || isJoining ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {isSessionPending ? "Checking account..." : "Joining..."}
        </>
      ) : hasJoined ? (
        <>
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Joined event
        </>
      ) : session?.user ? (
        "Join event"
      ) : (
        "Sign in to join"
      )}
    </button>
  );
}
