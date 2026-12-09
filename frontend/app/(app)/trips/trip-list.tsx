import Link from "next/link";
import type { Trip } from "@/lib/trips";
import { TripStatusBadge } from "./trip-status-badge";
import {
  BusFront,
  CalendarDays,
  ChevronRight,
  MapPin,
  Package,
} from "lucide-react";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});

export function TripList({ trips }: { trips: Trip[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-fog-200 bg-white">
      <div className="flex items-center justify-between border-b border-fog-200 bg-fog-50/60 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-ocean-800">Trip records</h3>
          <p className="mt-0.5 text-xs text-fog-600">
            {trips.length} {trips.length === 1 ? "trip" : "trips"} found
          </p>
        </div>

        <BusFront className="size-5 text-ocean-500" />
      </div>

      {trips.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-ocean-50">
            <BusFront className="size-6 text-ocean-600" />
          </div>
          <p className="mt-3 font-medium text-ocean-800">No trips yet</p>
          <p className="mt-1 max-w-sm text-sm text-fog-600">
            Your trips will appear here once a trip has been created.
          </p>
        </div>
      ) : (
        <ul className="grid max-h-[420px] gap-2 overflow-y-auto p-3 lg:grid-cols-2">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link
                href={`/trips/${trip.id}`}
                className="group flex items-center gap-3 rounded-lg border border-fog-200 bg-white px-3 py-3 transition-colors hover:border-ocean-200 hover:bg-fog-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-ocean-50 text-ocean-600">
                  <BusFront className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="truncate text-sm font-semibold text-ocean-800">
                      {trip.destination}
                    </h2>
                    <TripStatusBadge status={trip.status} />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-ocean-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3.5" />
                      {trip.vehicleNumber}
                    </span>

                    <span className="flex items-center gap-1">
                      <Package className="size-3.5" />
                      {trip.parcelCount}{" "}
                      {trip.parcelCount === 1 ? "parcel" : "parcels"}
                    </span>

                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3.5" />
                      {timeFormat.format(new Date(trip.createdAt))}
                    </span>
                  </div>
                </div>

                <ChevronRight className="size-4 shrink-0 text-fog-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ocean-600" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
