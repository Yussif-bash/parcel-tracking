import { Parcel } from "./parcels";

export function getStatusStyle(status: Parcel["status"]) {
  const styles = {
    REGISTERED: "border-fog-200 bg-fog-400 text-ocean-800",
    IN_TRANSIT: "border-ocean-200 bg-ocean-50 text-fog-700",
    ARRIVED: "border-ocean-200 bg-ocean-100 text-ocean-800",
    COLLECTED: "border-fog-200 bg-fog-100 text-fog-700",
    CANCELLED: "border-coral-300 bg-coral-50 text-fog-200",
  };

  return styles[status];
}
