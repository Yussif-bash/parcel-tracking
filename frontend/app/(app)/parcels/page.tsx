import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { RegisterParcelForm } from "./register-parcel-form";
import { TripList } from "../trips/trip-list";
import { listDrivers, listTrips } from "@/lib/trips";



export default async function ParcelsPage() {
  const user = await requireUser();

  if (user.role === "DRIVER") redirect("/");

    const [trips, drivers] = await Promise.all([listTrips(), listDrivers()]);
  
  // Start fetching parcels without blocking the page render.

  return (
    <>
      <section className="mt-4">
        <div className="my-3">
          {trips.length === 0 && (
            <button>Create Trip</button>
          )}
          <TripList trips={trips} ></TripList>
        </div>
        <h2 className="mb-3 text-lg font-medium text-ocean-800">
          Register a parcel
        </h2>

        <p className="mb-2 text-ocean-600">
          Register a parcel and see the latest ones.
        </p>
        <RegisterParcelForm />
      </section>

     
    </>
  );
}
