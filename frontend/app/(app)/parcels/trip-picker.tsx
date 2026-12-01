"use client";

import type { Trip } from "@/lib/trips";

export const NO_VEHICLE = "none";

type Props = {
  trips: Trip[];
  selected: string | null;
  onSelect: (value: string) => void;
  onAddTrip: () => void;
  error?: string;
};

const optionClass =
  "flex cursor-pointer items-start gap-3 rounded-lg border border-fog-300 bg-white p-3 has-[:checked]:border-ocean-600 has-[:checked]:bg-ocean-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ocean-600/30";

export function TripPicker({ trips, selected, onSelect, onAddTrip, error }: Props) {
  if (trips.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-fog-300 bg-fog-50 p-4">
        <p className="text-sm font-medium text-ocean-800">No vehicle is loading</p>
        <p className="mt-1 text-sm text-ocean-500">
          Create a trip to put this parcel on a vehicle, or register it now and add it later.
        </p>
        <button
          type="button"
          onClick={onAddTrip}
          className="mt-3 h-9 rounded-lg bg-coral-600 px-4 text-sm font-medium text-white hover:bg-coral-700"
        >
          Create a trip
        </button>
      </div>
    );
  }

  return (
    <fieldset aria-describedby={error ? "vehicle-error" : undefined}>
      <legend className="text-base font-medium text-ocean-800">Loading Vehicles</legend>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {trips.map((trip) => (
          <label key={trip.id} className={optionClass}>
            <input
              type="radio"
              name="vehicle"
              value={trip.id}
              checked={selected === trip.id}
              onChange={() => onSelect(trip.id)}
              className="mt-1 accent-ocean-600"
            />
            <span>
              <span className="block font-medium text-ocean-800">{trip.destination}</span>
              <span className="block text-sm text-ocean-500">
                {trip.vehicleNumber} · {trip.driverName}
              </span>
              <span className="block text-xs text-ocean-500">
                {trip.parcelCount} {trip.parcelCount === 1 ? "parcel" : "parcels"} so far
              </span>
            </span>
          </label>
        ))}

        <label className={optionClass}>
          <input
            type="radio"
            name="vehicle"
            value={NO_VEHICLE}
            checked={selected === NO_VEHICLE}
            onChange={() => onSelect(NO_VEHICLE)}
            className="mt-1 accent-ocean-600"
          />
          <span>
            <span className="block font-medium text-ocean-500">No vehicle yet</span>
            <span className="block text-sm text-ocean-500">Add it to a vehicle later</span>
          </span>
        </label>
      </div>

      {error && (
        <p id="vehicle-error" className="mt-2 text-xs text-coral-700">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onAddTrip}
        className="mt-2 text-sm font-medium text-ocean-700 underline underline-offset-2 hover:text-ocean-800"
      >
        Vehicle missing? Add it
      </button>
    </fieldset>
  );
}