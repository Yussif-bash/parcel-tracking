import { requireUser } from "@/lib/session";
import { getMyTrips, listTrips } from "@/lib/trips";
import { TripList } from "./trip-list";

export default async function TripsPage() {
  const user = await requireUser();

  const isDriver = user.role === "DRIVER";

  const trips = isDriver ? await getMyTrips() : await listTrips();

  return (
    <>
      <h1 className="text-2xl font-medium text-ocean-800">
        {isDriver ? "My Trips" : "Trips"}
      </h1>

      <p className="mt-1 text-ocean-500">
        {isDriver
          ? "View your trip history and track your previous journeys."
          : "Vehicles that are loading or on the road."}
      </p>

      <section className="mt-6">
        <TripList trips={trips} />
      </section>
    </>
  );
}
