"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  tripId: string;
  action: "depart" | "arrive";
  parcelCount: number;
};

const parcels = (count: number) =>
  `${count} ${count === 1 ? "parcel" : "parcels"}`;

const copy = {
  depart: {
    start: "Depart",
    confirm: "Yes, depart",
    pending: "Departing…",
    question: (count: number) =>
      `Depart with ${parcels(count)}? This can't be undone.`,
  },
  arrive: {
    start: "Arrived",
    confirm: "Yes, arrived",
    pending: "Saving…",
    question: (count: number) =>
      `Confirm you have arrived with ${parcels(count)}?`,
  },
} as const;

export function TripActionButton({ tripId, action, parcelCount }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = copy[action];

  async function run() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch(`/api/trips/${tripId}/${action}`, {
        method: "POST",
      });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (response.ok) {
        setConfirming(false);
        router.refresh();
        return;
      }

      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Something went wrong. Please try again.");
      setConfirming(false);
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-coral-500 bg-coral-50 px-3 py-2.5 text-sm text-coral-700"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-[18px] shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {confirming ? (
        <div className="space-y-3 rounded-lg border border-ocean-600 bg-ocean-50 p-4">
          <p className="text-sm font-medium text-ocean-800">
            {text.question(parcelCount)}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={pending}
              className="h-12 flex-1 rounded-lg border border-fog-300 bg-white font-medium text-fog-700 hover:bg-fog-100 disabled:opacity-60"
            >
              Not yet
            </button>
            <button
              type="button"
              onClick={run}
              disabled={pending}
              className="h-12 flex-1 rounded-lg bg-coral-600 font-medium text-white hover:bg-coral-700 disabled:opacity-60"
            >
              {pending ? text.pending : text.confirm}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="h-10 w-full rounded-lg bg-coral-600 text-lg font-medium text-white hover:bg-coral-700"
        >
          {text.start}
        </button>
      )}
    </div>
  );
}
