import { Send } from "lucide-react";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SidebarNavigation } from "@/components/layout/sidebar-navigation";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";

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

  return (
    <div className="min-h-screen bg-fog-50 md:flex">
      {/* Desktop Sidebar */}
      <aside className="relative isolate sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-hidden bg-ocean-800 text-fog-100 md:flex">
        {/* Header */}
        <div className="relative z-10 flex h-24 items-center border-b border-white/10 px-6">
          <Link href="/" className="flex items-center gap-3">
            <Send className="size-8 text-coral-500" />
            <span className="text-2xl font-bold tracking-tight">SendTrack</span>
          </Link>
        </div>

        {/* Navigation */}
        <SidebarNavigation variant="desktop" user={user} />

        {/* Bottom illustration */}
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-0 h-64">
          <Image
            src="/images/hiace-on-the-road.jpg"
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
      <div className="relative isolate overflow-hidden border-b border-ocean-700 bg-ocean-800/40 text-white md:hidden">
        {/* Background illustration */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src="/images/hiace-on-the-road.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[center_65%] opacity-30"
          />

          {/* Blend image into sidebar background */}
          <div className="absolute inset-0 bg-gradient-to-r from-ocean-800 via-ocean-800/85 to-ocean-800/60" />
          <div className="absolute inset-0 bg-gradient-to-b from-ocean-800/30 via-transparent to-ocean-800" />
        </div>

        <div className="relative z-10 flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-1">
            <MobileSidebar user={user} />
            <Link href="/" className="flex items-center gap-2">
              <Send className="size-7 text-coral-500" />
              <span className="text-xl font-bold">SendTrack</span>
            </Link>
          </div>

          <span className="text-sm font-medium">{user.name}</span>
        </div>
      </div>

      {/* Main Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
