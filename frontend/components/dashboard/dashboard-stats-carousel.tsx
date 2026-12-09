"use client";

import { CalendarDays, Check, Layers, Package, Truck } from "lucide-react";

type IconName = "calendar" | "package" | "truck" | "check" | "layers";

export type DashboardStat = {
  label: string;
  count: number;
  description: string;
  icon: IconName;
  bgIcon: IconName;
  iconStyle: string;
  bgIconStyle: string;
  background: string;
};

const icons = {
  calendar: CalendarDays,
  package: Package,
  truck: Truck,
  check: Check,
  layers: Layers,
};

export function DashboardStatsCarousel({ stats }: { stats: DashboardStat[] }) {
  return (
    <div
      aria-label="Parcel statistics"
      className="flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 xl:grid-cols-4"
    >
      {stats.map((stat) => {
        const Icon = icons[stat.icon];
        const BgIcon = icons[stat.bgIcon];

        return (
          <div
            key={stat.label}
            className={`relative min-h-[148px] w-[82%] min-w-[48%] snap-start overflow-hidden rounded-xl border border-black/5 p-4 shadow-sm transition-shadow hover:shadow-md sm:w-auto sm:min-w-0 ${stat.background}`}
          >
            <div className="relative z-10 flex items-start gap-3">
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-full ${stat.iconStyle}`}
              >
                <Icon className="size-4" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-fog-700">{stat.label}</p>

                <p className="mt-1 text-3xl font-bold tracking-tight text-ocean-800">
                  {stat.count.toLocaleString()}
                </p>

                <p className="mt-1 text-xs text-fog-800 ">{stat.description}</p>
              </div>
            </div>

            <BgIcon
              className={`pointer-events-none absolute right-2 bottom-2 size-14 ${stat.bgIconStyle} opacity-20`}
              strokeWidth={2}
            />
          </div>
        );
      })}
    </div>
  );
}
