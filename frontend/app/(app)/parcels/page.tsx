import { redirect } from "next/navigation";
import { listParcels, Parcel } from "@/lib/parcels";
import { requireUser } from "@/lib/session";
import { listDrivers, listTrips } from "@/lib/trips";
import { ParcelList } from "./parcel-list";
import { RegisterParcelForm } from "./register-parcel-form";
import { Suspense } from "react";
import { ParcelListSkeleton } from "@/components/parcels/parcel-list-skeleton";

// async function RecentParcels({ parcelsPromise }: { parcelsPromise: Promise<Parcel[]> }) {
//   const parcels = await parcelsPromise;
//   return <ParcelList parcels={parcels} />;
// }


export default async function ParcelsPage() {
  const user = await requireUser();
  if (user.role === "DRIVER") redirect("/");

  const [parcels, loadingTrips, drivers] = await Promise.all([
    listParcels(),
    listTrips(["PLANNED"]),
    listDrivers(),
  ]);

  return (
    <>
      <h1 className="text-2xl font-medium text-ocean-800">Parcels</h1>
      <p className="mt-1 text-ocean-500">Register a parcel and see the latest ones.</p>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-medium text-ocean-800">Register a parcel</h2>
        <RegisterParcelForm loadingTrips={loadingTrips} drivers={drivers} />
      </section>

        <section className="mt-8">
          <h2 className="mb-3 text-lg font-medium text-ocean-800">
              Recent parcels
          </h2>

          <Suspense fallback={<ParcelListSkeleton count={parcels.length} />}>
              <ParcelList parcels={parcels}  
              />
          </Suspense>
        </section> 
    </>
  );
}