import { ParcelSearch } from "../../components/parcels/parcel-search";
import { Skeleton } from "@/components/ui/skeleton";
import { listParcels, Parcel } from "@/lib/parcels";
import { requireUser } from "@/lib/session";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { DriverHome } from "./driver-home";
import { LiveClock } from "@/components/dashboard/live-clock";

function getAccraDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Accra",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getAccraFormattedDate() {
  return new Intl.DateTimeFormat("en-GH", {
    timeZone: "Africa/Accra",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());
}


async function DashboardStats({
  parcelsPromise,
}: {
  parcelsPromise: Promise<Parcel[]>;
}) {
  const parcels = await parcelsPromise;
  const today = getAccraDateKey(new Date());

  const todayCount = parcels.filter(
    (parcel) => getAccraDateKey(new Date(parcel.createdAt)) === today
  ).length;

  const inTransitCount = parcels.filter(
    (parcel) => parcel.status === "IN_TRANSIT"
  ).length;

  const awaitingCollectionCount = parcels.filter(
    (parcel) => parcel.status === "ARRIVED"
  ).length;

  const stats = [
  {
    label: "Created Today",
    count: todayCount,
    background: "bg-fog-50",
    title: "text-fog-700",
    countText: "text-fog-900",
  },
  {
    label: "In Transit",
    count: inTransitCount,
    background: "bg-ocean-50",
    title: "text-ocean-700",
    countText: "text-ocean-800",
  },
  {
    label: "Awaiting Collection",
    count: awaitingCollectionCount,
    background: "bg-coral-50",
    title: "text-coral-700",
    countText: "text-coral-700",
  },
];

  return (
   <div className="flex flex-col sm:flex-row gap-4">
  {stats.map((stat) => (
    <div
      key={stat.label}
      className={`flex w-full flex-col justify-center rounded-xl border border-black/5 p-5 ${stat.background}`}
    >
      <p className={`text-center text-sm font-medium ${stat.title}`}>
        {stat.label}
      </p>

      <p className={`mt-2 text-center text-3xl font-bold ${stat.countText}`}>
        {stat.count}
      </p>
    </div>
  ))}
</div>
  );
}

function greet(): string {
  const hours = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Accra",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date())
  );

  if (hours < 12) return "Morning";
  if (hours < 17) return "Afternoon";
  return "Evening";
}

const currentDate = getAccraFormattedDate()

async function ParcelSearchSection({parcelsPromise}: {parcelsPromise: Promise<Parcel[]>}) {
  const parcels = await parcelsPromise;

  return <ParcelSearch parcels={parcels}/>
}

export default async function HomePage() {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];
  const parcelsPromise = listParcels();

  return (
    <>
        <div className="bg-ocean-800 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-center">
            <h1 className="text-2xl font-medium text-fog-400">Good {greet()}, {firstName}</h1>
            <div className="flex sm:flex-col items-end gap-3">
              <p className="text-fog-400">{currentDate}</p>
              <LiveClock/>
            </div>
        </div>
        {user.role === "DRIVER" ? (
          <div className="mt-6">
            <DriverHome />
          </div>
          ) : (
            <>
              <p className="mt-4 text-ocean-600">Register parcels and see what has arrived.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center my-4">
                <Link
                  href="/parcels"
                  className="inline-flex h-10 items-center rounded-lg bg-coral-600 px-4 font-medium text-white hover:bg-coral-700"
                >
                  <Plus className="me-2"/>
                   Register a parcel
                </Link>

                <Suspense
                  fallback={<Skeleton className="h-10 "/>}
                >
                  <ParcelSearchSection parcelsPromise={parcelsPromise}/>
                </Suspense>
                
              </div>

               <Suspense
                  fallback={
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                      {[1, 2, 3].map((item) => (
                        <div
                          key={item}
                          className="w-full space-y-2 rounded-md bg-fog-500 p-4"
                        >
                          <Skeleton className="mx-auto h-4 w-36" />
                          <Skeleton className="mx-auto h-9 w-12" />
                        </div>
                      ))}
                    </div>
                  }
                >
                  <DashboardStats parcelsPromise={parcelsPromise} />
                </Suspense>
            </>
          )}

       
    </>
  );
}