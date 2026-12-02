import { ParcelListSkeleton } from "@/components/parcels/parcel-list-skeleton";
import { Suspense } from "react";
import { ParcelList } from "./parcel-list";
import { listParcels, Parcel } from "@/lib/parcels";


async function RecentParcels({ parcelsPromise }: { parcelsPromise: Promise<Parcel[]> }) {
  const parcels = await parcelsPromise;
  return <ParcelList parcels={parcels} />;
}

export default async function parcelList() {
    const parcelsPromise = listParcels()
    return(
         <section className="mt-8">
    <h2 className="mb-3 text-lg font-medium text-ocean-800">
        Recent parcels
    </h2>

    <Suspense fallback={<ParcelListSkeleton count={(await parcelsPromise).length} />}>
        <RecentParcels parcelsPromise={parcelsPromise} />
    </Suspense>
</section> 
    )
}