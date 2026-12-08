import type { Trip } from "@/lib/trips";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BellIcon,
  CarFront,
  Check,
  ClipboardList,
  Clock,
  Package,
  Zap,
} from "lucide-react";
import { TripProgress } from "@/app/(app)/trips/trips-progress";

const stages = [
  { label: "Trip planned", status: "PLANNED" },
  { label: "On the road", status: "DEPARTED" },
  { label: "Arrived at destination", status: "ARRIVED" },
] as const;

export function DriverDashboardSidebar({ trip }: { trip: Trip }) {
  const currentStage = stages.findIndex(
    (stage) => stage.status === trip.status,
  );
  const showNotification = true;

  return (
    <aside className="space-y-5">
      {/* Trip Progress */}
      <section className="rounded-xl border border-fog-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-ocean-50">
            <CarFront className="size-5 text-ocean-700" />
          </div>

          <h2 className="font-semibold text-ocean-900">Trip Progress</h2>
        </div>

        <div className="mb-5 rounded-lg bg-fog-50 p-4">
          <p className="text-xs text-fog-500">Current destination</p>
          <p className="mt-1 font-semibold text-ocean-900">
            {trip.destination}
          </p>

          <p className="mt-3 text-xs text-fog-500">Assigned parcels</p>
          <p className="text-2xl font-bold text-ocean-900">
            {trip.parcelCount}
          </p>
        </div>
        <TripProgress status={trip.status} />
      </section>

      {/* Quick Actions */}
      <section className="rounded-xl border border-fog-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-coral-50">
            <Zap className="size-5 text-coral-600" />
          </div>

          <h2 className="font-semibold text-ocean-900">Quick Actions</h2>
        </div>

        <div className="space-y-2">
          <Link
            href="/trips"
            className="group flex min-h-12 items-center justify-between rounded-lg border border-fog-200 bg-fog-50 px-3 py-3 text-sm font-medium text-ocean-900 transition-colors hover:border-ocean-300 hover:bg-ocean-50"
          >
            <span className="flex items-center gap-3">
              <CarFront className="size-5 text-ocean-700" />
              View My Trips
            </span>

            <ArrowRight className="size-4 text-fog-400 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/parcels"
            className="group flex min-h-12 items-center justify-between rounded-lg border border-fog-200 bg-fog-50 px-3 py-3 text-sm font-medium text-ocean-900 transition-colors hover:border-ocean-300 hover:bg-ocean-50"
          >
            <span className="flex items-center gap-3">
              <Package className="size-5 text-ocean-700" />
              View My Parcels
            </span>

            <ArrowRight className="size-4 text-fog-400 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/parcels"
            className="group flex min-h-12 items-center justify-between rounded-lg border border-fog-200 bg-fog-50 px-3 py-3 text-sm font-medium text-ocean-900 transition-colors hover:border-ocean-300 hover:bg-ocean-50"
          >
            <span className="flex items-center gap-3">
              <ClipboardList className="size-5 text-ocean-700" />
              Register a Parcel
            </span>

            <ArrowRight className="size-4 text-fog-400 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
      {/* notifications */}
      <section className="rounded-xl border border-fog-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="size-5 text-ocean-700" />

            <h2 className="font-semibold text-ocean-900">Notifications</h2>
          </div>

          <span className="rounded-full bg-coral-600 px-2 py-1 text-xs font-semibold text-white">
            2
          </span>
        </div>

        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-ocean-50">
              <Package className="size-4 text-ocean-700" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium text-ocean-900">
                New parcels assigned
              </p>
              <p className="mt-1 truncate text-xs leading-5 text-fog-500">
                Parcels have been assigned to your current trip.
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-fog-400">
                <Clock className="size-3" />
                Recently
              </p>
            </div>

            <span className="mt-1 size-2 shrink-0 rounded-full bg-coral-500" />
          </div>

          <div className="border-t border-fog-100 pt-4">
            <div className="flex gap-3">
              <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-ocean-50">
                <CarFront className="size-4 text-ocean-700" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-ocean-900">
                  Trip reminder
                </p>
                <p className="mt-1 text-xs truncate leading-5 text-fog-500">
                  Check your assigned parcels before departing.
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-fog-400">
                  <Clock className="size-3" />
                  Recently
                </p>
              </div>

              <span className="mt-1 size-2 shrink-0 rounded-full bg-coral-500" />
            </div>
          </div>
        </div>

        <Link
          href="/notifications"
          className="mt-5 flex items-center justify-center gap-2 border-t border-fog-100 pt-4 text-sm font-semibold text-ocean-700 transition-colors hover:text-ocean-900"
        >
          View all notifications
          <ArrowRight className="size-4" />
        </Link>
      </section>
    </aside>
  );
}
