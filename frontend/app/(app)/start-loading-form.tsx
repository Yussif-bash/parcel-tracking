"use client";

import { CircleAlert, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  firstMessagePerField,
  inputClass,
  type FieldErrors,
} from "@/lib/forms";

export function StartLoadingForm() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function openDialog() {
    setFieldErrors({});
    setFormError(null);
    dialogRef.current?.showModal();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);

    try {
      // No driver in the request: the backend uses whoever is logged in.
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Object.fromEntries(new FormData(event.currentTarget)),
        ),
      });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (response.status === 201) {
        dialogRef.current?.close();
        router.refresh();
        return;
      }

      const body = await response.json().catch(() => null);
      const errors =
        response.status === 400 ? firstMessagePerField(body?.details) : {};

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
      } else if (response.status === 409) {
        setFormError(body?.error ?? "You are already loading a vehicle.");
        router.refresh();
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
    <>
      <button
        type="button"
        onClick={openDialog}
        className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-coral-600 px-5 text-sm font-semibold text-fog-400 shadow-sm transition-colors hover:bg-coral-700"
      >
        Start Loading
      </button>

      <dialog
        ref={dialogRef}
        onClick={(event) => {
          if (event.target === dialogRef.current && !submitting) {
            dialogRef.current?.close();
          }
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
        <div className="flex items-center justify-between border-b border-fog-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-ocean-900">
              Start loading
            </h2>
            <p className="mt-1 text-sm text-fog-500">
              Enter your vehicle and destination details.
            </p>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={submitting}
            aria-label="Close dialog"
            className="flex size-9 items-center justify-center rounded-lg text-fog-500 transition-colors hover:bg-fog-100 disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
          <p className="text-sm leading-6 text-ocean-600">
            Tap this when your vehicle is next in line, so parcels for your
            destination can be assigned to you.
          </p>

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

          <div>
            <label
              htmlFor="vehicleNumber"
              className="block text-sm font-medium text-ocean-800"
            >
              Vehicle number
            </label>

            <input
              id="vehicleNumber"
              name="vehicleNumber"
              type="text"
              placeholder="Eg. ER 1031-23"
              autoCapitalize="characters"
              aria-invalid={fieldErrors.vehicleNumber ? true : undefined}
              aria-describedby={
                fieldErrors.vehicleNumber ? "vehicleNumber-error" : undefined
              }
              className={`${inputClass} h-12 uppercase`}
            />

            {fieldErrors.vehicleNumber && (
              <p
                id="vehicleNumber-error"
                className="mt-1 text-xs text-coral-700"
              >
                {fieldErrors.vehicleNumber}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="destination"
              className="block text-sm font-medium text-ocean-800"
            >
              Destination
            </label>

            <input
              id="destination"
              name="destination"
              type="text"
              placeholder="Eg. Accra"
              aria-invalid={fieldErrors.destination ? true : undefined}
              aria-describedby={
                fieldErrors.destination ? "destination-error" : undefined
              }
              className={`${inputClass} h-12`}
            />

            {fieldErrors.destination && (
              <p id="destination-error" className="mt-1 text-xs text-coral-700">
                {fieldErrors.destination}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="h-12 w-full rounded-lg bg-coral-600 text-base font-semibold text-white transition-colors hover:bg-coral-700 disabled:opacity-60"
          >
            {submitting ? "Starting…" : "I'm loading"}
          </button>
        </form>
      </dialog>
    </>
  );
}
