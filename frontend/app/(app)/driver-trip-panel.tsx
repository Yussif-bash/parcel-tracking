import type { Parcel } from "@/lib/parcels";
import type { Trip } from "@/lib/trips";
import { ParcelList } from "./parcels/list/parcel-list";
import { RegisterParcelForm } from "./parcels/register-parcel-form";
import { TripActionButton } from "./trip-action-button";
import { TripStatusBadge } from "./trips/trip-status-badge";

export function DriverTripPanel({ trip, parcels }: { trip: Trip; parcels: Parcel[] }) {
  const loading = trip.status === "PLANNED";

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-fog-200 bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-ocean-500">{loading ? "Loading for" : "On the road to"}</p>
            <p className="text-2xl font-medium text-ocean-800">{trip.destination}</p>
            <p className="text-sm text-ocean-500">{trip.vehicleNumber}</p>
          </div>
          <TripStatusBadge status={trip.status} />
        </div>

        <p className="mt-3 text-sm text-ocean-800">
          {trip.parcelCount} {trip.parcelCount === 1 ? "parcel" : "parcels"} on board
        </p>

        <div className="mt-4">
          <TripActionButton
            key={trip.status}
            tripId={trip.id}
            action={loading ? "depart" : "arrive"}
            parcelCount={trip.parcelCount}
          />
        </div>
      </section>

      {loading && (
        <section>
          <h2 className="mb-3 text-lg font-medium text-ocean-800">Receive a parcel</h2>
          <RegisterParcelForm loadingTrips={[]} drivers={[]} ownTrip={trip} />
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-medium text-ocean-800">On this trip</h2>
        <ParcelList parcels={parcels} />
      </section>
    </div>
  );
}