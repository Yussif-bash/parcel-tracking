import {
  ArrowLeft,
  BusFront,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
} from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listParcels } from "@/lib/parcels";
import { getTrip } from "@/lib/trips";
import { ParcelList } from "../../parcels/parcel-list";
import { TripActionButton } from "../../trip-action-button";
import { TripStatusBadge } from "../trip-status-badge";
import { ParcelTripButton } from "./parcel-trip-button";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});

export default async function TripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const trip = await getTrip(id);

  const loading = trip.status === "PLANNED";
  const canManage = user.role !== "DRIVER";

  const waiting =
    loading && canManage
      ? (await listParcels()).filter(
          (parcel) => parcel.status === "REGISTERED" && !parcel.tripId,
        )
      : [];

  return (
    <div className="space-y-7">
      {/* Back navigation */}
      <Link
        href="/trips"
        className="inline-flex items-center gap-2 text-sm font-medium text-ocean-600 transition-colors hover:text-ocean-800"
      >
        <ArrowLeft className="size-4" />
        Back to trips
      </Link>

      {/* Trip overview */}
      <section className="overflow-hidden rounded-xl border border-fog-200 bg-white">
        <div className="border-b border-fog-200 bg-ocean-800 px-5 py-5 text-white sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm text-ocean-100">
                <MapPin className="size-4" />
                Trip destination
              </div>

              <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                {trip.destination}
              </h1>

              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ocean-100">
                <BusFront className="size-4" />
                {trip.vehicleNumber}
                <span className="text-ocean-400">·</span>
                {trip.driverName}
              </p>
            </div>

            <TripStatusBadge status={trip.status} />
          </div>
        </div>

        {/* Trip summary */}
        <div className="grid grid-cols-2 divide-x divide-fog-200 sm:grid-cols-3">
          <div className="px-5 py-4">
            <div className="flex items-center gap-2 text-xs text-fog-600">
              <Package className="size-4" />
              Parcels
            </div>
            <p className="mt-1 text-xl font-semibold text-ocean-800">
              {trip.parcelCount}
            </p>
          </div>

          <div className="px-5 py-4">
            <div className="flex items-center gap-2 text-xs text-fog-600">
              <CalendarDays className="size-4" />
              Created
            </div>
            <p className="mt-1 text-sm font-medium text-ocean-800">
              {timeFormat.format(new Date(trip.createdAt))}
            </p>
          </div>

          <div className="col-span-2 border-t border-fog-200 px-5 py-4 sm:col-span-1 sm:border-t-0">
            <div className="flex items-center gap-2 text-xs text-fog-600">
              <Clock3 className="size-4" />
              Trip progress
            </div>
            <p className="mt-1 text-sm font-medium text-ocean-800">
              {trip.arrivedAt
                ? "Journey completed"
                : trip.departedAt
                  ? "On the road"
                  : "Loading parcels"}
            </p>
          </div>
        </div>

        {/* Staff trip controls */}
        {canManage &&
          (trip.status === "PLANNED" || trip.status === "DEPARTED") && (
            <div className="border-t border-fog-200 bg-fog-50/70 px-5 py-4 sm:px-6">
              <div className="max-w-sm">
                <TripActionButton
                  key={trip.status}
                  tripId={trip.id}
                  action={loading ? "depart" : "arrive"}
                  parcelCount={trip.parcelCount}
                />
                <p className="mt-2 text-xs text-fog-600">
                  Staff override: use this if the driver cannot update the trip
                  from their phone.
                </p>
              </div>
            </div>
          )}
      </section>

      {/* Trip timeline */}
      <section>
        <h2 className="mb-3 text-base font-semibold text-ocean-800">
          Trip timeline
        </h2>

        <div className="rounded-xl border border-fog-200 bg-white p-4 sm:p-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-ocean-200 text-ocean-800">
                <Package className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ocean-800">
                  Loading started
                </p>
                <p className="mt-1 text-xs text-fog-600">
                  {timeFormat.format(new Date(trip.createdAt))}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${
                  trip.departedAt
                    ? "bg-ocean-200 text-ocean-600"
                    : "bg-fog-100 text-fog-600"
                }`}
              >
                <BusFront className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ocean-800">Departed</p>
                <p className="mt-1 text-xs text-fog-600">
                  {trip.departedAt
                    ? timeFormat.format(new Date(trip.departedAt))
                    : "Not departed yet"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${
                  trip.arrivedAt
                    ? "bg-ocean-200 text-ocean-800"
                    : "bg-fog-100 text-fog-600"
                }`}
              >
                <CheckCircle2 className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ocean-800">Arrived</p>
                <p className="mt-1 text-xs text-fog-600">
                  {trip.arrivedAt
                    ? timeFormat.format(new Date(trip.arrivedAt))
                    : "Not arrived yet"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Onboard parcels */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ocean-800">
              Onboard parcels
            </h2>
            <p className="mt-0.5 text-sm text-fog-600">
              Parcels assigned to this vehicle.
            </p>
          </div>

          <span className="rounded-lg bg-ocean-50 px-3 py-1.5 text-sm font-semibold text-ocean-700">
            {trip.parcelCount}
          </span>
        </div>

        <ParcelList
          parcels={trip.parcels}
          emptyTitle="Nothing on board yet"
          emptyText="Register a parcel for this vehicle, or add a waiting one below."
          action={
            loading && canManage
              ? (parcel) => (
                  <ParcelTripButton
                    tripId={trip.id}
                    parcelId={parcel.id}
                    mode="remove"
                  />
                )
              : undefined
          }
        />
      </section>

      {/* Waiting parcels - staff only */}
      {loading && canManage && (
        <section>
          <div className="mb-3">
            <h2 className="text-base font-semibold text-ocean-800">
              Waiting for a vehicle
            </h2>
            <p className="mt-0.5 text-sm text-fog-600">
              Unassigned parcels that can be added to this trip to{" "}
              {trip.destination}.
            </p>
          </div>

          <ParcelList
            parcels={waiting}
            emptyTitle="No parcels are waiting"
            emptyText="Unassigned parcels will appear here."
            action={(parcel) => (
              <ParcelTripButton
                tripId={trip.id}
                parcelId={parcel.id}
                mode="add"
              />
            )}
          />
        </section>
      )}
    </div>
  );
}
