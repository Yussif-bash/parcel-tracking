import { listParcels } from "@/lib/parcels";
import { getMyTrip } from "@/lib/trips";
import { DriverTripPanel } from "./driver-trip-panel";
import { StartLoadingForm } from "./start-loading-form";

export async function DriverHome() {
  const trip = await getMyTrip();
  if (!trip) return <StartLoadingForm />;

  // The backend only sends a driver their own parcels. Here we keep the ones on this trip.
  const parcels = (await listParcels()).filter((parcel) => parcel.tripId === trip.id);
  return <DriverTripPanel trip={trip} parcels={parcels} />;
}