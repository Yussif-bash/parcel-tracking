import type { Parcel } from "@/lib/parcels";
import type { Trip } from "@/lib/trips";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { CurrentTripCard } from "@/components/dashboard/current-trip-card";
import { DriverDashboardSidebar } from "@/components/dashboard/driver-dashboard-sidebar";
import { TripParcelsTable } from "@/components/dashboard/driver-trip-parcels-table";
import { Package } from "lucide-react";
import { RegisterParcelForm } from "./parcels/register-parcel-form";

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
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_296px]">
          <div className="min-w-0 space-y-5">
            <CurrentTripCard trip={trip} />

            <div className="flex flex-col gap-4 rounded-lg bg-ocean-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ocean-200">
                  <Package className="size-5 text-ocean-700" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ocean-900">
                    Receive parcels while on this trip
                  </p>
                  <p className="mt-1 text-sm leading-5 text-ocean-700">
                    Register parcels to assign them to your current trip.
                  </p>
                </div>
              </div>

              <RegisterParcelForm ownTrip={trip} />
            </div>

            <DashboardStats parcels={parcels} />
            {/* Parcels on this trip  */}
            <TripParcelsTable parcels={parcels} />
          </div>

          <DriverDashboardSidebar trip={trip} />
        </div>
      </div>
    </>
  );
}
