"use client";

import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { firstMessagePerField, inputClass, type FieldErrors } from "@/lib/forms";

export function StartLoadingForm() {
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      });

      if (response.status === 401) {
        router.push("/login");
        router.refresh();
        return;
      }

      if (response.status === 201) {
        router.refresh();
        return;
      }

      const body = await response.json().catch(() => null);
      const errors = response.status === 400 ? firstMessagePerField(body?.details) : {};

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
      } else if (response.status === 409) {
        setFormError(body?.error ?? "You are already loading a vehicle.");
        router.refresh();
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } catch {
      setFormError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4 rounded-xl border border-fog-200 bg-white p-5"
    >
      <div>
        <h2 className="text-lg font-medium text-ocean-800">Start loading</h2>
        <p className="mt-1 text-sm text-ocean-500">
          Tap this when your vehicle is next in line, so parcels for your destination can be assigned to you.
        </p>
      </div>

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
        <label htmlFor="vehicleNumber" className="block text-sm font-medium text-ocean-800">
          Vehicle number
        </label>
        <input
          id="vehicleNumber"
          name="vehicleNumber"
          type="text"
          autoCapitalize="characters"
          aria-invalid={fieldErrors.vehicleNumber ? true : undefined}
          aria-describedby={fieldErrors.vehicleNumber ? "vehicleNumber-error" : undefined}
          className={`${inputClass} h-12 uppercase`}
        />
        {fieldErrors.vehicleNumber && (
          <p id="vehicleNumber-error" className="mt-1 text-xs text-coral-700">
            {fieldErrors.vehicleNumber}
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
          aria-invalid={fieldErrors.destination ? true : undefined}
          aria-describedby={fieldErrors.destination ? "destination-error" : undefined}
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
        className="h-14 w-full rounded-lg bg-coral-600 text-lg font-medium text-white hover:bg-coral-700 disabled:opacity-60"
      >
        {submitting ? "Starting…" : "I'm loading"}
      </button>
    </form>
  );
}