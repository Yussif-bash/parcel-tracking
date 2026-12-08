import type { Trip } from "@/lib/trips";
import { CarFront, Check, Circle, MapPin, Package, Truck } from "lucide-react";
import { TripActionButton } from "@/app/(app)/trip-action-button";
import { TripProgress } from "@/app/(app)/trips/trips-progress";
import Image from "next/image";

const statusStyles = {
  PLANNED: "bg-fog-100 text-fog-700",
  DEPARTED: "bg-ocean-100 text-ocean-800",
  ARRIVED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-coral-100 text-coral-700",
};

export function CurrentTripCard({ trip }: { trip: Trip }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-fog-200 bg-white shadow-sm">
      {/* Trip header */}
      <div className="relative overflow-hidden bg-ocean-800 px-5 py-2 text-white">
        <div className="absolute -right-8 -top-20 size-56 rounded-full border-[35px] border-white/[0.04]" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full bg-white/10">
              <CarFront className="size-7" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Your Current Trip</h2>
              <p className="text-sm text-ocean-100">
                On the road to {trip.destination}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-semibold ${statusStyles[trip.status]}`}
          >
            <span className="mr-2 inline-block size-2 rounded-full bg-current" />
            {trip.status}
          </span>
        </div>
      </div>

      {/* Trip body */}
      <div className="flex flex-col sm:flex-row">
        {/* Vehicle image */}
        <div className="relative h-40 w-full shrink-0 overflow-hidden bg-fog-100 sm:h-auto sm:min-h-40 sm:w-50">
          <Image
            src="/images/hiace-on-the-road.jpg"
            alt="Trip vehicle"
            fill
            sizes="(max-width: 640px) 100vw, 112px"
            className="object-cover"
          />
        </div>

        {/* Trip details */}
        <div className="min-w-0 flex-1 p-4">
          {/* Trip information */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-3">
            <div className="flex min-w-0 gap-2">
              <MapPin className="size-5 shrink-0 text-ocean-700" />
              <div className="min-w-0">
                <p className="text-xs text-fog-500">Destination</p>
                <p className="truncate text-sm font-semibold text-ocean-900">
                  {trip.destination}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 gap-2">
              <CarFront className="size-5 shrink-0 text-ocean-700" />
              <div className="min-w-0">
                <p className="text-xs text-fog-500">Vehicle</p>
                <p className="truncate text-sm font-semibold text-ocean-900">
                  {trip.vehicleNumber}
                </p>
              </div>
            </div>

            <div className="flex min-w-0 gap-2">
              <Package className="size-5 shrink-0 text-ocean-700" />
              <div>
                <p className="text-xs text-fog-500">Parcels</p>
                <p className="text-sm font-semibold text-ocean-900">
                  {trip.parcelCount}
                </p>
              </div>
            </div>
          </div>

          {/* Progress and action */}
          <div className="mt-5 flex flex-col gap-4 border-t border-fog-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <TripProgress status={trip.status} />
            </div>

            <div className="w-full lg:w-40">
              {trip.status === "PLANNED" && (
                <TripActionButton
                  tripId={trip.id}
                  action="depart"
                  parcelCount={trip.parcelCount}
                />
              )}

              {trip.status === "DEPARTED" && (
                <TripActionButton
                  tripId={trip.id}
                  action="arrive"
                  parcelCount={trip.parcelCount}
                />
              )}

              {trip.status === "ARRIVED" && (
                <div className="flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-50 text-sm font-semibold text-emerald-700">
                  <Check className="size-4" />
                  Trip Completed
                </div>
              )}

              {trip.status === "CANCELLED" && (
                <div className="flex h-10 items-center justify-center rounded-lg bg-coral-50 text-sm font-semibold text-coral-700">
                  Trip Cancelled
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Trip information */}
      {/* <div className="grid grid-cols-1 mt-3 divide-fog-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="flex gap-2 p-2">
          <MapPin className="size-6 shrink-0 text-ocean-700" />
          <div className="min-w-0">
            <p className="text-xs text-fog-500">Destination</p>
            <p className="truncate font-semibold text-ocean-900">
              {trip.destination}
            </p>
          </div>
        </div>

        <div className="flex  gap-2 p-2">
          <CarFront className="size-6 shrink-0 text-ocean-700" />
          <div className="min-w-0">
            <p className="text-xs text-fog-500">Vehicle</p>
            <p className="truncate font-semibold text-ocean-900">
              {trip.vehicleNumber}
            </p>
          </div>
        </div>

        <div className="flex gap-2 p-2">
          <Package className="size-6 shrink-0 text-ocean-700" />
          <div>
            <p className="text-xs text-fog-500">Parcels</p>
            <p className="font-semibold text-ocean-900">{trip.parcelCount}</p>
          </div>
        </div>
      </div> */}

      {/* Trip progress and action */}
      {/* <div className="flex flex-col mt-3 gap-5 p-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <TripProgress status={trip.status} />
        </div>

        <div className="w-full lg:w-52">
          {trip.status === "PLANNED" && (
            <TripActionButton
              tripId={trip.id}
              action="depart"
              parcelCount={trip.parcelCount}
            />
          )}

          {trip.status === "DEPARTED" && (
            <TripActionButton
              tripId={trip.id}
              action="arrive"
              parcelCount={trip.parcelCount}
            />
          )}

          {trip.status === "ARRIVED" && (
            <div className="flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-50 text-sm font-semibold text-emerald-700">
              <Check className="size-5" />
              Trip Completed
            </div>
          )}

          {trip.status === "CANCELLED" && (
            <div className="flex h-12 items-center justify-center rounded-lg bg-coral-50 text-sm font-semibold text-coral-700">
              Trip Cancelled
            </div>
          )}
        </div>
      </div> */}
    </section>
  );
}
