"use client";

import { LayoutDashboard, Package, Truck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type SidebarNavigationProps = {
  variant: "desktop" | "mobile";
  user: {
    role: "ADMIN" | "CASHIER" | "DRIVER" | "OWNER";
  };
};

export function SidebarNavigation({ variant, user }: SidebarNavigationProps) {
  const pathname = usePathname();

  const navigation = [
    {
      label: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
    },
    ...(user.role !== "DRIVER"
      ? [
          {
            label: "Parcels",
            href: "/parcels",
            icon: Package,
          },
          {
            label: "Trips",
            href: "/trips",
            icon: Truck,
          },
        ]
      : []),
  ];

  return (
    <nav
      aria-label={
        variant === "desktop" ? "Main navigation" : "Mobile navigation"
      }
      className={
        variant === "desktop"
          ? "relative z-10 flex-1 space-y-2 px-3 py-6"
          : "flex gap-2 overflow-x-auto px-3 pb-3"
      }
    >
      {navigation.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={
              variant === "desktop"
                ? `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-ocean-600 text-white"
                      : "text-fog-300 hover:bg-white/10 hover:text-white"
                  }`
                : `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-ocean-600 text-white"
                      : "bg-white/10 text-fog-100 hover:bg-white/20"
                  }`
            }
          >
            <Icon className={variant === "desktop" ? "size-5" : "size-4"} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
