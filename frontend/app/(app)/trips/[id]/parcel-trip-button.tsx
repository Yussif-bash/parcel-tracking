"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
          : await fetch(`/api/trips/${tripId}/parcels/${parcelId}`, { method: "DELETE" });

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
      setError("Could not reach the server. Check your connection and try again.");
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
        className="h-8 rounded-md border border-fog-300 px-3 text-sm font-medium text-fog-700 hover:bg-fog-100 disabled:opacity-60"
      >
        {pending ? "Saving…" : mode === "add" ? "Add" : "Remove"}
      </button>
      {error && (
        <span role="alert" className="max-w-56 text-right text-xs text-coral-700">
          {error}
        </span>
      )}
    </span>
  );
}