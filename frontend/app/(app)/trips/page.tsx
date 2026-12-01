import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { listTrips } from "@/lib/trips";
import { TripList } from "./trip-list";

export default async function TripsPage() {
  const user = await requireUser();
  if (user.role === "DRIVER") redirect("/");

  const trips = await listTrips();

  return (
    <>
      <h1 className="text-2xl font-medium text-ocean-800">Trips</h1>
      <p className="mt-1 text-ocean-500">Vehicles that are loading or on the road.</p>

      <section className="mt-6">
        <TripList trips={trips} />
      </section>
    </>
  );
}