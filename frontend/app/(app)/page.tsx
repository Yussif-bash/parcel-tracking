import { ParcelSearch } from "../../components/parcels/parcel-search";
import { Skeleton } from "@/components/ui/skeleton";
import { listParcels, Parcel } from "@/lib/parcels";
import { requireUser } from "@/lib/session";
import Link from "next/link";
import { Suspense } from "react";
import {
  Plus,
  Package,
  CalendarDays,
  Truck,
  Check,
  Clock,
  CarFront,
  List,
  Users2,
  Zap,
  ArrowRight,
  ArrowUpRight,
  Layers,
  MapPin,
  BellIcon,
} from "lucide-react";
import { DriverHome } from "./driver-home";
import { LiveClock } from "@/components/dashboard/live-clock";
import { RecentParcelsSection } from "@/components/parcels/recent-parcels";
import {
  getAccraDateKey,
  getAccraFormattedDate,
  greet,
} from "@/lib/date-format";
import { listDrivers, listTrips } from "@/lib/trips";
import { TripStatusBadge } from "./trips/trip-status-badge";
import { TripProgress } from "./trips/trips-progress";
import Image from "next/image";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { RegisterParcelForm } from "./parcels/register-parcel-form";

const currentDate = getAccraFormattedDate();

async function ParcelSearchSection({
  parcelsPromise,
}: {
  parcelsPromise: Promise<Parcel[]>;
}) {
  const parcels = await parcelsPromise;

  return <ParcelSearch parcels={parcels} />;
}

export default async function HomePage() {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];
  const lastName = user.name.split(" ")[1];
  const parcelsPromise = listParcels();
  const isDriver = user.role === "DRIVER";

  const [filteredTrips, loadingTrips, drivers] = isDriver
    ? [[], [], []]
    : await Promise.all([
        listTrips().then((trips) =>
          trips.filter(
            (trip) => trip.status === "PLANNED" || trip.status === "DEPARTED",
          ),
        ),
        listTrips(["PLANNED"]),
        listDrivers(),
      ]);

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 rounded-xl px-2 py-1 sm:flex-row sm:items-center sm:justify-between">
        {/* Greeting */}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-ocean-800 sm:text-2xl">
            Good {greet()}, {firstName}
          </h1>
          {user.role === "DRIVER" ? (
            <p className="mt-1 text-sm text-fog-600">
              Here's your transport overview for today. Have a safe journey!
            </p>
          ) : (
            <p className="text-sm text-fog-700">
              Here's what's happening with your parcels today.
            </p>
          )}
        </div>

        {/* Date, Time and Avatar */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {/* Date */}
          <div className="flex items-center gap-2">
            <CalendarDays className="size-5 shrink-0 text-ocean-600" />

            <div className="flex flex-col">
              <p className="text-sm font-medium text-ocean-800">
                {currentDate}
              </p>
              <p className="text-xs text-fog-700">Accra, Ghana</p>
            </div>
          </div>

          {/* Date divider */}
          <div className="hidden h-9 w-px bg-fog-200 sm:block" />

          {/* Time */}
          <div className="flex items-center gap-2">
            <Clock className="size-5 shrink-0 text-ocean-600" />

            <div className="flex flex-col">
              <LiveClock />
              <p className="text-xs text-fog-700">Accra time</p>
            </div>
          </div>

          {/* Time divider */}
          <div className="hidden h-9 w-px bg-fog-200 sm:block" />

          {/* Avatar */}
          <div className="hidden sm:flex size-10 shrink-0 items-center justify-center rounded-full bg-ocean-800">
            <p className="font-bold text-fog-100">
              {firstName.charAt(0)}
              {lastName.charAt(0)}
            </p>
          </div>
        </div>
      </div>

      {user.role === "DRIVER" ? (
        <div className="mt-6 space-y-5">
          <DriverHome />
        </div>
      ) : (
        <>
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="space-y-4 rounded-xl border border-fog-200 bg-white p-5"
                  >
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-9 w-16" />
                    <Skeleton className="h-3 w-36" />
                  </div>
                ))}
              </div>
            }
          >
            <DashboardStats parcels={parcelsPromise} />
          </Suspense>

          <div className="my-6 grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
            {/* Parcel Search */}
            <Suspense
              fallback={
                <div className="rounded-xl border border-fog-200 bg-white p-5 shadow-sm">
                  <Skeleton className="mb-3 h-5 w-36" />
                  <Skeleton className="mb-5 h-4 w-64" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              }
            >
              <ParcelSearchSection parcelsPromise={parcelsPromise} />
            </Suspense>

            {/* Quick Actions */}
            <section className="flex flex-col rounded-xl border border-fog-200 bg-white p-5 shadow-sm">
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-fog-100">
                  <Zap className="size-5 text-coral-600" />
                </div>

                <div>
                  <h2 className="font-semibold text-ocean-800">
                    Quick Actions
                  </h2>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 flex flex-1 flex-col gap-3">
                <RegisterParcelForm
                  loadingTrips={loadingTrips}
                  drivers={drivers}
                  triggerClassName="group flex min-h-12 w-full items-center justify-between rounded-lg bg-coral-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-coral-700"
                />

                <Link
                  href="/trips"
                  className="group flex min-h-12 items-center justify-between rounded-lg border border-fog-200 px-4 py-3 text-sm font-medium text-ocean-800 transition-colors hover:border-ocean-600 hover:bg-fog-50"
                >
                  <span className="flex items-center gap-3">
                    <CarFront className="size-5 text-ocean-700" />
                    Create a trip
                  </span>
                  <ArrowUpRight className="size-4 text-fog-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/parcels"
                  className="group flex min-h-12 items-center justify-between rounded-lg border border-fog-200 px-4 py-3 text-sm font-medium text-ocean-800 transition-colors hover:border-ocean-600 hover:bg-fog-50"
                >
                  <span className="flex items-center gap-3">
                    <List className="size-5 text-ocean-700" />
                    View all parcels
                  </span>
                  <ArrowUpRight className="size-4 text-fog-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/staff"
                  className="group flex min-h-12 items-center justify-between rounded-lg border border-fog-200 px-4 py-3 text-sm font-medium text-ocean-800 transition-colors hover:border-ocean-600 hover:bg-fog-50"
                >
                  <span className="flex items-center gap-3">
                    <Users2 className="size-5 text-ocean-700" />
                    Manage staff
                  </span>
                  <ArrowUpRight className="size-4 text-fog-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </section>
          </div>

          {/* Dashboard bottom panels */}
          <div className="my-6 grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
            {/* Recent Parcels */}
            <section className="flex h-[360px] min-w-0 flex-col overflow-hidden rounded-xl border border-fog-200 bg-white shadow-sm">
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-fog-100 px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-fog-100 p-2">
                    <Package className="size-5 text-ocean-700" />
                  </div>
                  <h2 className="text-sm font-semibold text-ocean-800">
                    Recent Parcels
                  </h2>
                </div>

                <Link
                  href="/parcels"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ocean-600 transition-colors hover:text-coral-600"
                >
                  View all
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="hidden shrink-0 grid-cols-[1.25fr_1fr_0.9fr_0.8fr_20px] items-center gap-3 bg-fog-50 px-5 py-3 sm:grid">
                <p className="text-xs font-semibold text-fog-600">
                  Tracking code
                </p>
                <p className="text-xs font-semibold text-fog-600">Receiver</p>
                <p className="text-xs font-semibold text-fog-600">Status</p>
                <p className="text-xs font-semibold text-fog-600">Created</p>
                <span />
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5">
                <Suspense
                  fallback={
                    <div className="space-y-4 py-5">
                      {[1, 2, 3, 4].map((item) => (
                        <Skeleton key={item} className="h-12 w-full" />
                      ))}
                    </div>
                  }
                >
                  <RecentParcelsSection parcelsPromise={parcelsPromise} />
                </Suspense>
              </div>
            </section>

            {/* Active Trips */}
            <section className="flex h-[360px] min-w-0 flex-col overflow-hidden rounded-xl border border-fog-200 bg-white shadow-sm">
              {/* Header */}
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-fog-100 px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-ocean-100 p-2">
                    <CarFront className="size-5 text-ocean-700" />
                  </div>

                  <h2 className="text-sm font-semibold text-ocean-800">
                    Active Trips
                  </h2>
                </div>

                <Link
                  href="/trips"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ocean-600 transition-colors hover:text-coral-600"
                >
                  View all
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {/* Trips list */}
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 bg-fog-50">
                {filteredTrips.length > 0 ? (
                  filteredTrips.map((trip) => {
                    const isLoading = trip.status === "PLANNED";

                    return (
                      <article key={trip.id} className="overflow-hidden">
                        {/* Image and trip information side by side */}
                        <div className="flex">
                          {/* Bus image */}
                          <div className="relative h-32 w-1/2 shrink-0 overflow-hidden bg-fog-100 rounded-md">
                            <Image
                              src={
                                isLoading
                                  ? "/images/bus-at-station.jpg"
                                  : "/images/bus-on-road.jpg"
                              }
                              alt={
                                isLoading
                                  ? "Bus waiting at a transport station"
                                  : "Bus travelling on the road"
                              }
                              fill
                              sizes="(max-width: 1280px) 50vw, 200px"
                              className="object-cover"
                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-ocean-800/70 via-transparent to-transparent" />
                          </div>

                          {/* Trip information */}
                          <div className="flex min-w-0 flex-1 items-center p-3 sm:p-4">
                            <div className="flex flex-col gap-2">
                              <TripStatusBadge status={trip.status} />
                              <p className="font-semibold">
                                {trip.destination}
                              </p>
                              <div className="flex min-w-0 items-center gap-2">
                                <div className="flex gap-2 items-center">
                                  <CarFront className="size-4 text-ocean-700" />
                                  <p className="truncate text-sm font-semibold text-ocean-800">
                                    {trip.vehicleNumber}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Progress bar at the bottom */}
                        <div className="border-t border-fog-100 py-3 sm:px-4">
                          <TripProgress status={trip.status} />
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                    <div className="mb-4 rounded-full bg-fog-100 p-4">
                      <CarFront className="size-7 text-ocean-600" />
                    </div>

                    <h3 className="text-sm font-semibold text-ocean-800">
                      No active trips
                    </h3>

                    <p className="mt-2 max-w-[240px] text-xs leading-5 text-fog-600">
                      Trips that are being prepared or are currently on the road
                      will appear here.
                    </p>

                    <Link
                      href="/trips"
                      className="mt-4 text-xs font-semibold text-ocean-600 hover:text-coral-600"
                    >
                      Manage trips
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* notifications panel */}
          <div className="my-6 grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
            <section className="flex h-[180px] min-w-0 flex-col overflow-hidden rounded-xl border border-fog-200 bg-white shadow-sm">
              <div className="flex justify-between border-b border-fog-100 px-4 py-3">
                <div className="flex gap-2">
                  <BellIcon className="size-4 text-ocean-500" />
                  <h3 className="text-sm font-semibold text-ocean-800">
                    Notifications
                  </h3>
                </div>
                <Link
                  href="/trips"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ocean-600 transition-colors hover:text-coral-600"
                >
                  View all
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                <div className="mb-2 flex size-9 items-center justify-center rounded-full bg-ocean-50">
                  <BellIcon className="size-4 text-ocean-500" />
                </div>

                <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-fog-500">
                  New notifications will appear here when there's something to
                  share.
                </p>
              </div>
            </section>
            <section className="relative isolate flex h-[180px] min-w-0 flex-col justify-between overflow-hidden rounded-xl bg-ocean-800 shadow-sm">
              {/* Background image */}
              <Image
                src="/images/mountain-road.jpg"
                alt=""
                fill
                sizes="(max-width: 1280px) 100vw, 50vw"
                className="object-cover"
              />

              {/* Image overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-ocean-800/90 via-ocean-800/60 to-ocean-800/40" />

              {/* Route illustration */}
              <div className="pointer-events-none absolute inset-0">
                <svg
                  viewBox="0 0 500 220"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full"
                  fill="none"
                >
                  <path
                    d="M 185 180 L 215 180 L 245 150 L 290 150 L 325 115 L 370 115 L 401 80"
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="4 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.65"
                  />
                </svg>

                <MapPin className="absolute right-[15%] top-10 size-7 text-coral-400 drop-shadow-lg" />
              </div>

              {/* Content */}
              <div className="relative z-10 flex h-full flex-col items-start justify-between p-5">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white">
                    SendTrack
                  </h2>

                  <p className="mt-0.5 text-sm font-semibold text-coral-400">
                    Smarter transport.
                  </p>

                  <p className="mt-1 text-xs text-fog-100">
                    A more connected Ghana.
                  </p>
                </div>

                <button className="group flex items-center gap-2 rounded-lg border border-fog-400 px-4 py-1 text-xs font-semibold text-white transition-colors">
                  Learn more
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
