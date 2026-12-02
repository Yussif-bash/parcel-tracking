import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { listParcels } from "@/lib/parcels";
import { requireUser } from "@/lib/session";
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

export default async function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user.role === "DRIVER") redirect("/");

  const { id } = await params;
  const trip = await getTrip(id);
  const loading = trip.status === "PLANNED";

  // Parcels registered without a vehicle, which can be added while the trip is still loading.
  const waiting = loading
    ? (await listParcels()).filter((parcel) => parcel.status === "REGISTERED" && !parcel.tripId)
    : [];

  return (
    <>
      <Link href="/trips" className="inline-flex items-center gap-1 text-sm text-ocean-700 hover:underline">
        <ChevronLeft aria-hidden className="size-4" />
        All trips
      </Link>

      <section className="mt-4 rounded-xl border border-fog-200 bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-medium">{trip.destination}</h1>
            <p className="mt-1 text-sm text-fog-600">
              {trip.vehicleNumber} · {trip.driverName}
            </p>
          </div>
          <TripStatusBadge status={trip.status} />
        </div>

        <dl className="mt-4 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
          <div className="flex gap-2">
            <dt className="text-fog-600">Started loading</dt>
            <dd>{timeFormat.format(new Date(trip.createdAt))}</dd>
          </div>
          {trip.departedAt && (
            <div className="flex gap-2">
              <dt className="text-fog-600">Departed</dt>
              <dd>{timeFormat.format(new Date(trip.departedAt))}</dd>
            </div>
          )}
          {trip.arrivedAt && (
            <div className="flex gap-2">
              <dt className="text-fog-600">Arrived</dt>
              <dd>{timeFormat.format(new Date(trip.arrivedAt))}</dd>
            </div>
          )}
        </dl>

        {(trip.status === "PLANNED" || trip.status === "DEPARTED") && (
          <div className="mt-5 max-w-sm">
            <TripActionButton
              key={trip.status}
              tripId={trip.id}
              action={loading ? "depart" : "arrive"}
              parcelCount={trip.parcelCount}
            />
            <p className="mt-2 text-xs text-fog-600">
              Use this if the driver has forgotten to press it on their phone.
            </p>
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-medium">
          On board ({trip.parcelCount})
        </h2>
        <ParcelList
          parcels={trip.parcels}
          emptyTitle="Nothing on board yet"
          emptyText="Register a parcel for this vehicle, or add a waiting one below."
          action={
            loading
              ? (parcel) => <ParcelTripButton tripId={trip.id} parcelId={parcel.id} mode="remove" />
              : undefined
          }
        />
      </section>

      {loading && (
        <section className="mt-8">
          <h2 className="mb-1 text-lg font-medium">Waiting for a vehicle</h2>
          <p className="mb-3 text-sm text-fog-600">
            Parcels registered without a vehicle. Add the ones going to {trip.destination}.
          </p>
          <ParcelList
            parcels={waiting}
            emptyTitle="No parcels are waiting"
            emptyText="Parcels registered with No vehicle yet will appear here."
            action={(parcel) => (
              <ParcelTripButton tripId={trip.id} parcelId={parcel.id} mode="add" />
            )}
          />
        </section>
      )}
    </>
  );
}