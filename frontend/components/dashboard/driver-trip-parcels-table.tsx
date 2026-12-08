import type { Parcel } from "@/lib/parcels";
import { ArrowUpRight, Package, Phone } from "lucide-react";

const statusStyles = {
  REGISTERED: "bg-fog-100 text-fog-700",
  IN_TRANSIT: "bg-ocean-100 text-ocean-700",
  ARRIVED: "bg-emerald-100 text-emerald-700",
  COLLECTED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-coral-100 text-coral-700",
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date(date));

export function TripParcelsTable({ parcels }: { parcels: Parcel[] }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-fog-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fog-100 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-ocean-50">
            <Package className="size-5 text-ocean-700" />
          </div>

          <div>
            <h2 className="font-semibold text-ocean-900">
              Parcels on This Trip
            </h2>
            <p className="text-xs text-fog-500">
              Parcels assigned to your current trip
            </p>
          </div>
        </div>

        <span className="rounded-full bg-ocean-50 px-3 py-1.5 text-xs font-semibold text-ocean-700">
          {parcels.length} {parcels.length === 1 ? "Parcel" : "Parcels"}
        </span>
      </div>

      {parcels.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
          <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-fog-100">
            <Package className="size-7 text-fog-600" />
          </div>

          <h3 className="font-semibold text-ocean-900">
            No parcels assigned yet
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-relaxed text-fog-500">
            Parcels assigned to this trip will appear here. Check back when
            parcels have been registered and linked to your trip.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full text-left">
              <thead className="bg-fog-50">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold text-fog-600">
                    Tracking Code
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-fog-600">
                    Receiver
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-fog-600">
                    Status
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold text-fog-600">
                    Registered
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-fog-100">
                {parcels.map((parcel) => (
                  <tr
                    key={parcel.id}
                    className="transition-colors hover:bg-fog-50/70"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-ocean-800">
                        {parcel.trackingCode}
                      </p>
                      <p className="mt-0.5 max-w-40 truncate text-xs text-fog-500">
                        {parcel.description}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-ocean-900">
                        {parcel.receiverName}
                      </p>
                      <a
                        href={`tel:${parcel.receiverPhone}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs text-fog-500 hover:text-ocean-700"
                      >
                        <Phone className="size-3" />
                        {parcel.receiverPhone}
                      </a>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          statusStyles[parcel.status]
                        }`}
                      >
                        {parcel.status.replace("_", " ")}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-fog-600">
                      {formatDate(parcel.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile parcel cards */}
          <div className="divide-y divide-fog-100 sm:hidden">
            {parcels.map((parcel) => (
              <article key={parcel.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ocean-800">
                      {parcel.trackingCode}
                    </p>
                    <p className="mt-1 text-xs text-fog-500">
                      {formatDate(parcel.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      statusStyles[parcel.status]
                    }`}
                  >
                    {parcel.status.replace("_", " ")}
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium text-ocean-900">
                    {parcel.receiverName}
                  </p>

                  <a
                    href={`tel:${parcel.receiverPhone}`}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-fog-500"
                  >
                    <Phone className="size-3" />
                    {parcel.receiverPhone}
                    <ArrowUpRight className="size-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
