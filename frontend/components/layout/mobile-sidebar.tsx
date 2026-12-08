"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Truck, Send, Menu } from "lucide-react";
import { useState } from "react";
import Image from "next/image";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { SignOutButton } from "@/app/(app)/sign-out-button";

type MobileSidebarProps = {
  user: {
    name: string;
    role: "ADMIN" | "OWNER" | "CASHIER" | "DRIVER";
  };
};

export function MobileSidebar({ user }: MobileSidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open navigation menu"
        className="flex size-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10"
      >
        <Menu className="size-6" />
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-[280px] border-white/10 bg-ocean-800 p-0 text-fog-100"
      >
        {/* Sidebar background image */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <Image
            src="/images/bus-on-road.jpg"
            alt=""
            fill
            sizes="280px"
            className="object-contain object-[center_70%] opacity-80"
          />

          {/* Blend image into sidebar background */}
          <div className="absolute inset-0 bg-gradient-to-b from-ocean-800 via-ocean-800/80 to-transparent" />

          <div className="absolute inset-0 bg-gradient-to-t from-ocean-800/80 via-transparent to-ocean-800/20" />
        </div>
        {/* Sidebar content */}
        <div className="relative z-10 flex h-full flex-col">
          <SheetHeader className="flex h-24 justify-center border-b border-white/10 px-6 text-left">
            <SheetTitle className="flex items-center gap-3 text-white">
              <Send className="size-8 text-coral-500" />
              <span className="text-2xl font-bold tracking-tight">
                SendTrack
              </span>
            </SheetTitle>
          </SheetHeader>

          <nav
            aria-label="Mobile navigation"
            className="flex-1 space-y-2 px-3 py-6"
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
                  onClick={() => setOpen(false)}
                  className={`flex h-12 items-center gap-3 rounded-lg px-4 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-ocean-600 text-white"
                      : "text-fog-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="size-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-5">
            <p className="font-medium text-white">{user.name}</p>
            <p className="mt-1 text-xs text-coral-400">{user.role}</p>

            <div className="mt-4">
              <SignOutButton />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
