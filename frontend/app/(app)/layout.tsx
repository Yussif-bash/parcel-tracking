import { LayoutDashboard, Package, Truck, Send } from "lucide-react";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";
import React from "react";
import Link from "next/link";
import Image from "next/image";

const roleLabels = {
  ADMIN: "ADMIN",
  OWNER: "OWNER",
  CASHIER: "CASHIER",
  DRIVER: "DRIVER",
} as const;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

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
    <div className="min-h-screen bg-fog-50 md:flex">
      {/* Desktop Sidebar */}
      {/* <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ocean-800 text-fog-100 md:flex">
        <div className="flex h-24 items-center border-b border-white/10 px-6">
          <Link href="/" className="flex items-center gap-3">
            <Send className="size-8 text-coral-500" />
            <span className="text-2xl font-bold tracking-tight">SendTrack</span>
          </Link>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 space-y-2 px-3 py-6"
        >
          {navigation.map((item, index) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  index === 0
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
          <p className="mt-1 text-xs text-coral-400">{roleLabels[user.role]}</p>
          <div className="mt-4">
            <SignOutButton />
          </div>
        </div>
      </aside> */}

      <aside className="relative isolate sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-hidden bg-ocean-800 text-fog-100 md:flex">
        {/* Header */}
        <div className="relative z-10 flex h-24 items-center border-b border-white/10 px-6">
          <Link href="/" className="flex items-center gap-3">
            <Send className="size-8 text-coral-500" />
            <span className="text-2xl font-bold tracking-tight">SendTrack</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="relative z-10 flex-1 space-y-2 px-3 py-6"
        >
          {navigation.map((item, index) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  index === 0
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

        {/* Bottom illustration */}
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-0 h-64">
          <Image
            src="/images/bus-on-road.jpg"
            alt=""
            fill
            priority
            sizes="256px"
            className="object-contain object-[center_70%] opacity-90"
          />
          {/* top fade */}
          <div className="absolute inset-x-0  z-10 h-24 bg-gradient-to-b from-ocean-800 via-ocean-700 to-transparent" />
          {/* bottom fade */}
          <div className="absolute inset-0 bg-gradient-to-t from-ocean-800/60 via-transparent to-ocean-800/20" />
        </div>

        {/* User information */}
        <div className="relative z-10 border-t border-white/10 p-5">
          <p className="font-medium text-white">{user.name}</p>
          <p className="mt-1 text-xs text-coral-400">{roleLabels[user.role]}</p>
          <div className="mt-4">
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="border-b border-ocean-700 bg-ocean-800 text-white md:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <Send className="size-7 text-coral-500" />
            <span className="text-xl font-bold">SendTrack</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">{user.name}</span>
            <SignOutButton />
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex gap-2 overflow-x-auto px-3 pb-3"
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex shrink-0 items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm text-fog-100 hover:bg-white/20"
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
