import type { ReactNode } from "react";
import type { Parcel, ParcelStatus } from "@/lib/parcels";
import { CalendarDays, Package, Phone, UserRound } from "lucide-react";
import { formatCedis } from "@/lib/money";

const statusStyles: Record<ParcelStatus, { label: string; className: string }> =
  {
    REGISTERED: {
      label: "Registered",
      className: "bg-fog-100 text-fog-700",
    },
    IN_TRANSIT: {
      label: "In transit",
      className: "bg-ocean-50 text-ocean-700",
    },
    ARRIVED: {
      label: "Arrived",
      className: "bg-ocean-600 text-white",
    },
    COLLECTED: {
      label: "Collected",
      className: "bg-fog-200 text-fog-700",
    },
    CANCELLED: {
      label: "Cancelled",
      className: "bg-coral-50 text-coral-700",
    },
  };

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});

type Props = {
  parcels: Parcel[];
  action?: (parcel: Parcel) => ReactNode;
  emptyTitle?: string;
  emptyText?: string;
};

export function ParcelList({
  parcels,
  action,
  emptyTitle = "No parcels yet",
  emptyText = "Registered parcels will appear here.",
}: Props) {
  if (parcels.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-fog-300 bg-white px-6 py-10 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-ocean-50 text-ocean-600">
          <Package className="size-6" />
        </div>
        <p className="mt-3 font-medium text-ocean-800">{emptyTitle}</p>
        <p className="mt-1 max-w-sm text-sm text-fog-600">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-fog-200 bg-white">
      <div className="flex items-center justify-between border-b border-fog-200 bg-fog-50/60 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-ocean-800">
            Parcel records
          </h3>
          <p className="mt-0.5 text-xs text-fog-600">
            {parcels.length} {parcels.length === 1 ? "parcel" : "parcels"} found
          </p>
        </div>

        <Package className="size-5 text-ocean-500" />
      </div>

      <ul className="grid max-h-[280px] gap-2 overflow-y-auto p-3 lg:grid-cols-2">
        {parcels.map((parcel) => {
          const status = statusStyles[parcel.status];

          return (
            <li
              key={parcel.id}
              className="flex min-w-0 items-center gap-4 rounded-lg border border-fog-200 bg-white px-3 py-3 transition-colors hover:border-ocean-200 hover:bg-fog-50/50"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-ocean-50 text-ocean-600">
                <Package className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="truncate font-mono text-sm font-semibold text-ocean-800">
                    {parcel.trackingCode}
                  </p>

                  <p className="text-xs text-ocean-700 bg-fog-50 p-1 rounded-md">
                    {formatCedis(parcel.pricePesewas)}
                  </p>

                  <p
                    className={
                      parcel.paymentStatus === "PAID"
                        ? " font-medium text-ocean-600 text-xs"
                        : "font-medium text-white text-xs bg-coral-500 rounded-sm p-1"
                    }
                  >
                    {parcel.paymentStatus === "PAID" ? "Paid" : "Unpaid"}
                  </p>
                  <p
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}
                  >
                    {status.label}
                  </p>

                  {action && <div className="shrink-0">{action(parcel)}</div>}
                </div>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-fog-600">
                    <span className="flex min-w-0 items-center gap-1">
                      <UserRound className="size-3.5 shrink-0" />
                      <span className="truncate">{parcel.receiverName}</span>
                    </span>

                    <span className="flex items-center gap-1">
                      <Phone className="size-3.5 shrink-0" />
                      {parcel.receiverPhone}
                    </span>
                  </div>

                  <p className="flex shrink-0 items-center gap-1 text-[11px] text-fog-500">
                    <CalendarDays className="size-3 shrink-0" />
                    {timeFormat.format(new Date(parcel.createdAt))}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {parcels.length === 0 && (
        <div className="flex flex-col items-center px-6 py-8 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-ocean-50 text-ocean-600">
            <Package className="size-6" />
          </div>
          <p className="mt-3 font-medium text-ocean-800">{emptyTitle}</p>
          <p className="mt-1 max-w-sm text-sm text-fog-600">{emptyText}</p>
        </div>
      )}
    </div>
  );
}
