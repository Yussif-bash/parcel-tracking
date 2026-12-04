import type { Parcel } from "@/lib/parcels";
import { Badge } from "../ui/badge";
import { getAccraDateKey } from "@/lib/date-format";
import { EllipsisVertical } from "lucide-react";
import { getStatusStyle } from "@/lib/parcel-status";

export async function RecentParcelsSection({
  parcelsPromise,
}: {
  parcelsPromise: Promise<Parcel[]>;
}) {
  const parcels = await parcelsPromise;

  if (parcels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 rounded-full bg-fog-100 p-3">
          <PackageEmptyIcon />
        </div>
        <p className="text-sm font-medium text-ocean-800">No recent parcels</p>
        <p className="mt-1 text-xs text-fog-600">
          Registered parcels will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-fog-100">
      {parcels.map((parcel) => {
        const date = getAccraDateKey(new Date(parcel.createdAt));

        return (
          <div key={parcel.id}>
            {/* Mobile layout */}
            <div className="flex flex-col gap-3 py-4 sm:hidden">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-sm font-semibold tracking-wide text-ocean-800">
                  {parcel.trackingCode}
                </p>

                <Badge
                  variant="outline"
                  className={getStatusStyle(parcel.status)}
                >
                  {parcel.status.replaceAll("_", " ")}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-fog-500">Receiver</p>
                  <p className="truncate text-sm font-medium text-fog-800">
                    {parcel.receiverName}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs text-fog-500">Created</p>
                  <p className="text-sm text-fog-700">{date}</p>
                </div>
              </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden grid-cols-[1.25fr_1fr_0.9fr_0.8fr_20px] items-center gap-3 py-4 sm:grid">
              <p className="truncate text-sm font-semibold tracking-wide text-ocean-800">
                {parcel.trackingCode}
              </p>

              <p className="truncate text-sm text-fog-700">
                {parcel.receiverName}
              </p>

              <div>
                <Badge
                  variant="outline"
                  className={getStatusStyle(parcel.status)}
                >
                  {parcel.status.replaceAll("_", " ")}
                </Badge>
              </div>

              <p className="text-sm text-fog-600">{date}</p>

              <EllipsisVertical className="size-4 text-fog-500" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PackageEmptyIcon() {
  return (
    <svg
      className="size-6 text-fog-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M3 8v9l9 5 9-5V8" />
      <path d="M12 13v9" />
    </svg>
  );
}
