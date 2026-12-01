"use client";

import { CircleAlert, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { firstMessagePerField, inputClass, type FieldErrors } from "@/lib/forms";
import type { Driver, Trip } from "@/lib/trips";

type Props = {
  drivers: Driver[];
  open: boolean;
  onClose: () => void;
  onCreated: (trip: Trip) => void;
};

export function NewTripDialog({ drivers, open, onClose, onCreated }: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleClose() {
    setFieldErrors({});
    setFormError(null);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (response.status === 201) {
        const trip: Trip = await response.json();
        form.reset();
        router.refresh();
        onCreated(trip);
        onClose();
        return;
      }

      const body = await response.json().catch(() => null);
      const errors = response.status === 400 ? firstMessagePerField(body?.details) : {};

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
      } else if (response.status === 409) {
        setFormError(body?.error ?? "That driver is already loading a vehicle.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const error = (name: string) => fieldErrors[name];
  const closeDialog = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      aria-labelledby="new-trip-title"
      className="m-auto w-[min(30rem,calc(100%-2rem))] rounded-xl border border-fog-200 bg-fog-50 p-0 text-ocean-800 backdrop:bg-fog-900/40"
    >
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="new-trip-title" className="text-lg font-medium text-ocean-800">
              Create a trip
            </h2>
            <p className="mt-1 text-sm text-ocean-500">Add the vehicle that is loading now.</p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-md text-ocean-500 hover:text-coral-500"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        {drivers.length === 0 ? (
          <p className="rounded-lg bg-ocean-500 p-4 text-sm text-fog-700">
            There are no drivers yet. Ask the owner to add a driver account before creating a trip.
          </p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-coral-500 bg-coral-50 px-3 py-2.5 text-sm text-coral-700"
              >
                <CircleAlert aria-hidden className="mt-0.5 size-[18px] shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label htmlFor="driverId" className="block text-sm font-medium text-ocean-800">
                Driver
              </label>
              <select
                id="driverId"
                name="driverId"
                defaultValue=""
                aria-invalid={error("driverId") ? true : undefined}
                aria-describedby={error("driverId") ? "driverId-error" : undefined}
                className={`${inputClass} h-10`}
              >
                <option value="">Choose a driver</option>
                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.name}
                  </option>
                ))}
              </select>
              {error("driverId") && (
                <p id="driverId-error" className="mt-1 text-xs text-coral-700">
                  {error("driverId")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="vehicleNumber" className="block text-sm font-medium text-ocean-800">
                Vehicle number
              </label>
              <input
                id="vehicleNumber"
                name="vehicleNumber"
                type="text"
                aria-invalid={error("vehicleNumber") ? true : undefined}
                aria-describedby={error("vehicleNumber") ? "vehicleNumber-error" : undefined}
                className={`${inputClass} h-10 uppercase`}
              />
              {error("vehicleNumber") && (
                <p id="vehicleNumber-error" className="mt-1 text-xs text-coral-700">
                  {error("vehicleNumber")}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="destination" className="block text-sm font-medium text-ocean-800">
                Destination
              </label>
              <input
                id="destination"
                name="destination"
                type="text"
                aria-invalid={error("destination") ? true : undefined}
                aria-describedby={error("destination") ? "destination-error" : undefined}
                className={`${inputClass} h-10`}
              />
              {error("destination") && (
                <p id="destination-error" className="mt-1 text-xs text-coral-700">
                  {error("destination")}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={closeDialog}
                className="h-10 rounded-lg border border-fog-300 px-4 text-fog-700 hover:bg-fog-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-10 rounded-lg bg-coral-600 px-5 font-medium text-white hover:bg-coral-700 disabled:opacity-60"
              >
                {submitting ? "Creating…" : "Create trip"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}