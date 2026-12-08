import { listParcels } from "@/lib/parcels";
import { getMyTrip } from "@/lib/trips";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { DriverTripPanel } from "./driver-trip-panel";
import { StartLoadingForm } from "./start-loading-form";
import { TripParcelsTable } from "@/components/dashboard/driver-trip-parcels-table";

export async function DriverHome() {
  const [trip, parcels] = await Promise.all([getMyTrip(), listParcels()]);

  if (!trip) {
    const recentParcels = [...parcels]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);

    return (
      <div className="space-y-5">
        {/* Driver statistics */}
        <DashboardStats parcels={parcels} />

        {/* Empty trip state */}
        <section className="overflow-hidden rounded-2xl border border-fog-200 bg-white shadow-sm">
          <div className="relative overflow-hidden bg-ocean-800 px-6 py-7 text-white sm:px-8">
            <div className="absolute -right-10 -top-20 size-56 rounded-full border-[35px] border-white/[0.04]" />

            <div className="relative max-w-xl">
              <p className="text-sm font-medium text-ocean-100">
                Ready for your next journey?
              </p>

              <h2 className="mt-2 text-2xl font-bold">No active trip yet</h2>

              <p className="mt-2 text-sm leading-6 text-ocean-100">
                You don't have an active trip at the moment. Start loading a new
                trip when you're ready to go.
              </p>

              <StartLoadingForm />
            </div>
          </div>
        </section>

        {/* Recent parcels */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-ocean-900">
              Recent Parcels
            </h2>
            <p className="text-sm text-fog-500">
              The latest parcels available to you.
            </p>
          </div>

          <TripParcelsTable parcels={recentParcels} />
        </section>
      </div>
    );
  }

  const tripParcels = parcels.filter((parcel) => parcel.tripId === trip.id);

  return <DriverTripPanel trip={trip} parcels={tripParcels} />;
}
