import { listParcels } from "@/lib/parcels";
import { requireUser } from "@/lib/session";
import { getMyTrip, listDrivers, listTrips } from "@/lib/trips";
import { ParcelList } from "./parcel-list";
import { RegisterParcelForm } from "./register-parcel-form";
import { Suspense } from "react";
import { ParcelListSkeleton } from "@/components/parcels/parcel-list-skeleton";
import { PackagePlus } from "lucide-react";

export default async function ParcelsPage() {
  const user = await requireUser();
  const isDriver = user.role === "DRIVER";

  const [parcels, loadingTrips, drivers, ownTrip] = await Promise.all([
    listParcels(),
    isDriver ? Promise.resolve([]) : listTrips(["PLANNED"]),
    isDriver ? Promise.resolve([]) : listDrivers(),
    isDriver ? getMyTrip() : Promise.resolve(null),
  ]);

  return (
    <>
      <section className="relative isolate overflow-hidden rounded-2xl border border-ocean-100 bg-ocean-50 p-5 sm:p-6">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border-[30px] border-ocean-100/70" />
        <div className="pointer-events-none absolute -bottom-20 right-24 size-40 rounded-full bg-ocean-100/50 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ocean-100 text-ocean-700">
              <PackagePlus className="size-6" />
            </div>

            <div>
              <h1 className="text-xl font-semibold text-ocean-900 sm:text-2xl">
                {isDriver ? "My parcels" : "Manage your parcels"}
              </h1>
              <p className="mt-1 max-w-lg text-sm leading-6 text-ocean-700">
                {isDriver
                  ? "View and keep track of parcels assigned to your trips."
                  : "Register new parcels, assign them to loading vehicles, and keep track of your station's parcel records."}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {isDriver ? (
              ownTrip && <RegisterParcelForm ownTrip={ownTrip} />
            ) : (
              <RegisterParcelForm
                loadingTrips={loadingTrips}
                drivers={drivers}
              />
            )}
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-medium text-ocean-800">
          {isDriver ? "Your parcels" : "Recent parcels"}
        </h2>

        <Suspense fallback={<ParcelListSkeleton count={parcels.length} />}>
          <ParcelList parcels={parcels} />
        </Suspense>
      </section>
    </>
  );
}
