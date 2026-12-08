import type { Parcel } from "@/lib/parcels";
import type { Trip } from "@/lib/trips";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { CurrentTripCard } from "@/components/dashboard/current-trip-card";
import { DriverDashboardSidebar } from "@/components/dashboard/driver-dashboard-sidebar";
import { TripParcelsTable } from "@/components/dashboard/driver-trip-parcels-table";
import { Package } from "lucide-react";

export function DriverTripPanel({
  trip,
  parcels,
}: {
  trip: Trip;
  parcels: Parcel[];
}) {
  return (
    <>
      <div className="space-y-5">
        <DashboardStats parcels={parcels} />

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_296px]">
          <div className="min-w-0 space-y-5">
            <CurrentTripCard trip={trip} />

            <div className="bg-ocean-100 rounded-md p-3 flex justify-between">
              <div className="flex gap-3">
                <div className="flex size-9 items-center justify-center rounded-full bg-ocean-200">
                  <Package className="size-5 text-ocean-300" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    Receive parcels while on this trip
                  </p>
                  <p className="text-sm">
                    Use the button to register parcels for this trip
                  </p>
                </div>
              </div>
              <button className="bg-ocean-800 rounded-md p-2 text-white font-semibold">
                Register Parcel
              </button>
            </div>
            {/* Parcels on this trip  */}
            <TripParcelsTable parcels={parcels} />
          </div>

          <DriverDashboardSidebar trip={trip} />
        </div>
      </div>
    </>
  );
}
