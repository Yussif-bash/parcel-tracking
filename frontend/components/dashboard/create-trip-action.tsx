"use client";

import { useState } from "react";
import { ArrowUpRight, CarFront } from "lucide-react";
import type { Driver } from "@/lib/trips";
import { NewTripDialog } from "@/app/(app)/parcels/new-trip-dialog";

export function CreateTripAction({ drivers }: { drivers: Driver[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group flex min-h-12 w-full items-center justify-between rounded-lg border border-fog-200 px-4 py-3 text-sm font-medium text-ocean-800 transition-colors hover:border-ocean-600 hover:bg-fog-50"
      >
        <span className="flex items-center gap-3">
          <CarFront className="size-5 text-ocean-700" />
          Create a trip
        </span>

        <ArrowUpRight className="size-4 text-fog-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </button>

      <NewTripDialog
        drivers={drivers}
        open={open}
        onClose={() => setOpen(false)}
        onCreated={() => setOpen(false)}
      />
    </>
  );
}
