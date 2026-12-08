import { getAccraDateKey } from "@/lib/date-format";
import type { Parcel } from "@/lib/parcels";
import { CalendarDays, Check, Layers, Package, Truck } from "lucide-react";
import { DashboardStatsCarousel } from "./dashboard-stats-carousel";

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
      icon: "package",
      bgIcon: "calendar",
      iconStyle: "bg-fog-300 text-fog-600",
      bgIconStyle: "text-fog-600",
      background: "bg-fog-200",
    },
    {
      label: "In Transit",
      count: inTransitCount,
      description: "Currently on the road",
      icon: "truck",
      bgIcon: "truck",
      iconStyle: "bg-ocean-200 text-ocean-600",
      bgIconStyle: "text-ocean-600",
      background: "bg-ocean-300",
    },
    {
      label: "Awaiting Collection",
      count: awaitingCollectionCount,
      description: "Arrived at destination",
      icon: "check",
      bgIcon: "package",
      iconStyle: "bg-coral-200 text-white",
      bgIconStyle: "text-coral-300",
      background: "bg-coral-100",
    },
    {
      label: "Total Parcels",
      count: resolvedParcels.length,
      description: "All registered parcels",
      icon: "layers",
      bgIcon: "layers",
      iconStyle: "bg-fog-300 text-fog-600",
      bgIconStyle: "text-fog-600",
      background: "bg-fog-100",
    },
  ] satisfies import("./dashboard-stats-carousel").DashboardStat[];

  return <DashboardStatsCarousel stats={stats} />;
}
