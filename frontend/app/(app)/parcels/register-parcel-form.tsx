"use client";

import { ArrowUpRight, CircleAlert, CircleCheck, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  firstMessagePerField,
  inputClass,
  optionClass,
  type FieldErrors,
} from "@/lib/forms";
import type { Driver, Trip } from "@/lib/trips";
import { NewTripDialog } from "./new-trip-dialog";
import { NO_VEHICLE, TripPicker } from "./trip-picker";
import { formatCedis } from "@/lib/money";

type Registered = {
  trackingCode: string;
  receiverName: string;
  vehicle: string | null;
  fee: string;
};

type Props = {
  loadingTrips?: Trip[];
  drivers?: Driver[];
  ownTrip?: Trip;
  triggerClassName?: string;
};

const fields = [
  { name: "senderName", label: "Sender Name", type: "text" },
  { name: "senderPhone", label: "Sender Phone", type: "tel" },
  { name: "receiverName", label: "Receiver Name", type: "text" },
  { name: "receiverPhone", label: "Receiver Phone", type: "tel" },
] as const;

const payOptions = [
  {
    value: "SENDER",
    label: "Sender Pays",
    hint: "Fee is received by the cashier at the counter",
  },
  {
    value: "RECEIVER",
    label: "Receiver pays",
    hint: "Collected on delivery or at the parcel office",
  },
] as const;

export function RegisterParcelForm({
  loadingTrips = [],
  drivers = [],
  ownTrip,
  triggerClassName,
}: Props) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<Registered | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [tripDialogOpen, setTripDialogOpen] = useState(false);

  // A choice only counts while that vehicle is still in the loading list.
  const selection =
    selected === NO_VEHICLE || loadingTrips.some((trip) => trip.id === selected)
      ? selected
      : null;

  const chosenTrip =
    ownTrip ?? loadingTrips.find((trip) => trip.id === selection);

  function openDialog() {
    setFieldErrors({});
    setFormError(null);
    setRegistered(null);
    dialogRef.current?.showModal();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    setFieldErrors({});
    setFormError(null);
    setRegistered(null);

    if (!ownTrip && loadingTrips.length > 0 && selection === null) {
      setFieldErrors({
        tripId: "Choose the vehicle this parcel goes on, or No vehicle yet",
      });
      return;
    }

    setSubmitting(true);

    try {
      // "vehicle" is only the radio group's own name. The real value is the chosen trip.
      const { vehicle: _vehicle, ...details } = Object.fromEntries(
        new FormData(form),
      );

      const response = await fetch("/api/parcels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          chosenTrip ? { ...details, tripId: chosenTrip.id } : details,
        ),
      });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (response.status === 201) {
        const parcel = await response.json();

        setRegistered({
          trackingCode: parcel.trackingCode,
          receiverName: parcel.receiverName,
          vehicle: chosenTrip
            ? `${chosenTrip.destination} · ${chosenTrip.vehicleNumber}`
            : null,
          fee: `${formatCedis(parcel.pricePesewas)}, ${parcel.paymentStatus === "PAID" ? "paid by the sender" : "to be paid by the receiver"}`,
        });

        form.reset();
        setSelected(null);
        dialogRef.current?.close();
        router.refresh();
        return;
      }

      const body = await response.json().catch(() => null);
      const errors =
        response.status === 400 ? firstMessagePerField(body?.details) : {};

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        if (errors.tripId) router.refresh();
      } else if (response.status === 403) {
        setFormError("You don't have permission to register parcels.");
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } catch {
      setFormError(
        "Could not reach the server. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {registered && (
        <div
          role="status"
          className="rounded-xl border border-ocean-600 bg-ocean-50 p-4"
        >
          <p className="flex items-center gap-2 text-sm font-medium text-ocean-800">
            <CircleCheck aria-hidden className="size-[18px]" />
            Parcel registered for {registered.receiverName}
            {registered.vehicle ? ` on ${registered.vehicle}` : ""}
          </p>

          <p className="mt-2 text-xs text-fog-700">Tracking code</p>

          <p className="font-mono text-2xl font-medium tracking-wider text-ocean-800">
            {registered.trackingCode}
          </p>

          <p className="mt-1 text-sm text-fog-700">Fee {registered.fee}</p>

          <p className="mt-1 text-sm text-ocean-800">
            Write this code on the receipt.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={openDialog}
        className={
          triggerClassName ??
          "flex h-11 w-full items-center justify-center rounded-lg bg-ocean-800 px-5 text-sm font-semibold text-white transition-colors hover:bg-ocean-700 sm:w-auto"
        }
      >
        <span className="flex items-center gap-3">
          <Plus className="size-5" />
          Register a parcel
        </span>
        <ArrowUpRight className="size-4 opacity-70" />
      </button>

      <dialog
        ref={dialogRef}
        onClick={(event) => {
          if (event.target === dialogRef.current && !submitting) {
            dialogRef.current?.close();
          }
        }}
        onCancel={(event) => {
          if (submitting) event.preventDefault();
        }}
        className="
              m-auto
              max-h-[90dvh]
              w-[calc(100%-2rem)]
              max-w-2xl
              overflow-y-auto
              rounded-2xl
              border border-fog-200
              bg-white
              p-0
              shadow-2xl
              backdrop:bg-ocean-950/40
              backdrop:backdrop-blur-sm
            "
      >
        <div className="flex items-center justify-between border-b border-fog-200 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-ocean-900">
              Register a parcel
            </h2>
            <p className="mt-1 text-sm text-fog-600">
              Enter the sender and receiver details below.
            </p>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={submitting}
            aria-label="Close dialog"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-fog-600 transition-colors hover:bg-fog-100 hover:text-ocean-800 disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 p-5 sm:p-6"
        >
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-coral-500 bg-coral-50 px-3 py-2.5 text-sm text-coral-700"
            >
              <CircleAlert
                aria-hidden
                className="mt-0.5 size-[18px] shrink-0"
              />
              <span>{formError}</span>
            </div>
          )}

          {!ownTrip && (
            <TripPicker
              trips={loadingTrips}
              selected={selection}
              onSelect={setSelected}
              onAddTrip={() => setTripDialogOpen(true)}
              error={fieldErrors.tripId}
            />
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {fields.map(({ name, label, type }) => (
              <div key={name}>
                <label
                  htmlFor={name}
                  className="block text-sm font-medium text-ocean-800"
                >
                  {label}
                </label>

                <input
                  id={name}
                  name={name}
                  type={type}
                  inputMode={type === "tel" ? "tel" : undefined}
                  aria-invalid={fieldErrors[name] ? true : undefined}
                  aria-describedby={
                    fieldErrors[name] ? `${name}-error` : undefined
                  }
                  className={`${inputClass} h-10`}
                />

                {fieldErrors[name] && (
                  <p
                    id={`${name}-error`}
                    className="mt-1 text-xs text-coral-700"
                  >
                    {fieldErrors[name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-ocean-800"
            >
              Description
            </label>

            <textarea
              id="description"
              name="description"
              rows={3}
              maxLength={300}
              aria-invalid={fieldErrors.description ? true : undefined}
              aria-describedby={
                fieldErrors.description ? "description-error" : undefined
              }
              className={`${inputClass} py-2`}
            />

            {fieldErrors.description && (
              <p id="description-error" className="mt-1 text-xs text-coral-700">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-fog-700"
            >
              Delivery fee (GH₵)
            </label>
            <input
              id="price"
              name="price"
              type="text"
              inputMode="decimal"
              placeholder="25.00"
              aria-invalid={fieldErrors.price ? true : undefined}
              aria-describedby={fieldErrors.price ? "price-error" : undefined}
              className={`${inputClass} h-10 md:max-w-48`}
            />
            {fieldErrors.price && (
              <p id="price-error" className="mt-1 text-xs text-coral-700">
                {fieldErrors.price}
              </p>
            )}
          </div>

          <fieldset
            aria-describedby={fieldErrors.whoPays ? "whoPays-error" : undefined}
          >
            <legend className="text-sm font-medium text-fog-700">
              Who pays the delivery fee?
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {payOptions.map((option) => (
                <label key={option.value} className={optionClass}>
                  <input
                    type="radio"
                    name="whoPays"
                    value={option.value}
                    className="mt-1 accent-ocean-600"
                  />
                  <span>
                    <span className="block font-medium">{option.label}</span>
                    <span className="block text-sm text-fog-600">
                      {option.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {fieldErrors.whoPays && (
              <p id="whoPays-error" className="mt-2 text-xs text-coral-700">
                {fieldErrors.whoPays}
              </p>
            )}
          </fieldset>

          <button
            type="submit"
            disabled={submitting}
            className="h-11 w-full rounded-lg bg-coral-600 px-5 font-medium text-white transition-colors hover:bg-coral-700 disabled:opacity-60"
          >
            {submitting ? "Registering…" : "Register parcel"}
          </button>
        </form>
      </dialog>

      {!ownTrip && (
        <NewTripDialog
          drivers={drivers}
          open={tripDialogOpen}
          onClose={() => setTripDialogOpen(false)}
          onCreated={(trip) => setSelected(trip.id)}
        />
      )}
    </div>
  );
}
