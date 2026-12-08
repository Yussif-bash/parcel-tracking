import { getAccraDateKey } from "@/lib/date-format";
import type { Parcel } from "@/lib/parcels";
import { CalendarDays, Check, Layers, Package, Truck } from "lucide-react";

export async function DashboardStats({
  parcels,
}: {
  parcels: Parcel[] | Promise<Parcel[]>;
}) {
  const resolvedParcels = await parcels;
  const today = getAccraDateKey(new Date());

  const todayCount = resolvedParcels.filter(
    (parcel) => getAccraDateKey(new Date(parcel.createdAt)) === today,
  ).length;

  const inTransitCount = resolvedParcels.filter(
    (parcel) => parcel.status === "IN_TRANSIT",
  ).length;

  const awaitingCollectionCount = resolvedParcels.filter(
    (parcel) => parcel.status === "ARRIVED",
  ).length;

  const stats = [
    {
      label: "Created Today",
      count: todayCount,
      description: "Registered today",
      icon: Package,
      bgIcon: CalendarDays,
      iconStyle: "bg-fog-300 text-fog-600",
      bgIconStyle: "text-fog-600",
      background: "bg-fog-200",
    },
    {
      label: "In Transit",
      count: inTransitCount,
      description: "Currently on the road",
      icon: Truck,
      bgIcon: Truck,
      iconStyle: "bg-ocean-200 text-ocean-600",
      bgIconStyle: "text-ocean-600",
      background: "bg-ocean-300",
    },
    {
      label: "Awaiting Collection",
      count: awaitingCollectionCount,
      description: "Arrived at destination",
      bgIcon: Package,
      icon: Check,
      iconStyle: "bg-coral-200 text-white",
      bgIconStyle: "text-coral-300",
      background: "bg-coral-100",
    },
    {
      label: "Total Parcels",
      count: resolvedParcels.length,
      description: "All registered parcels",
      icon: Layers,
      bgIcon: Layers,
      iconStyle: "bg-fog-300 text-fog-600",
      bgIconStyle: "text-fog-600",
      background: "bg-fog-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const BgIcon = stat.bgIcon;

        return (
          <div
            key={stat.label}
            className={`relative overflow-hidden rounded-xl border border-black/5 ${stat.background} p-4 shadow-sm transition-shadow hover:shadow-md`}
          >
            <div className="relative z-10 flex gap-2">
              <div className={`rounded-full p-1 ${stat.iconStyle} h-8 w-8`}>
                <Icon className={`size-4,  `} />
              </div>
              <div className="flex flex-col items-center">
                <p className="text-sm font-medium text-fog-700">{stat.label}</p>
                <p className="text-3xl font-bold tracking-tight text-ocean-800">
                  {stat.count.toLocaleString()}
                </p>
                <p className=" text-xs text-fog-600">{stat.description}</p>
              </div>
            </div>

            <BgIcon
              className={`pointer-events-none absolute right-1 top-20 size-12 -translate-y-1/2 ${stat.bgIconStyle} opacity-[0.4]`}
              strokeWidth={2}
            />
          </div>
        );
      })}
    </div>
  );
}
