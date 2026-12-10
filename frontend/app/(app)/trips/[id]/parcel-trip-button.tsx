"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const modeStyles = {
  ADD: "bg-ocean-800 hover:bg-ocean-600",
  REMOVE: "bg-coral-600 hover:bg-coral-700",
};

type Props = { tripId: string; parcelId: string; mode: "add" | "remove" };

export function ParcelTripButton({ tripId, parcelId, mode }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setPending(true);
    setError(null);

    try {
      const response =
        mode === "add"
          ? await fetch(`/api/trips/${tripId}/parcels`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ parcelIds: [parcelId] }),
            })
          : await fetch(`/api/trips/${tripId}/parcels/${parcelId}`, {
              method: "DELETE",
            });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (response.ok) {
        router.refresh();
        return;
      }

      const body = await response.json().catch(() => null);
      setError(body?.error ?? "Something went wrong. Please try again.");
      router.refresh(); // the page may be out of date, for example if the vehicle has just left
    } catch {
      setError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className={`h-8 rounded-md px-3 text-sm font-medium text-white disabled:opacity-60 ${mode === "add" ? modeStyles.ADD : modeStyles.REMOVE}`}
      >
        {pending ? "Saving…" : mode === "add" ? "Add" : "Remove"}
      </button>
      {error && (
        <span
          role="alert"
          className="max-w-56 text-right text-xs text-coral-700"
        >
          {error}
        </span>
      )}
    </span>
  );
}
