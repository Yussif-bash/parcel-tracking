"use client";

import { useMemo, useState } from "react";
import { SearchIcon, UserRound, Phone, PackageSearch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { Parcel } from "@/lib/parcels";
import { getStatusStyle } from "@/lib/parcel-status";

export function ParcelSearch({ parcels }: { parcels: Parcel[] }) {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const filteredParcels = useMemo(() => {
    const query = submittedSearch.trim().toLowerCase();

    if (!query) return [];

    return parcels.filter((parcel) =>
      [parcel.trackingCode, parcel.senderPhone, parcel.receiverPhone].some(
        (value) => value?.toLowerCase().includes(query),
      ),
    );
  }, [parcels, submittedSearch]);

  function handleSearch() {
    setSubmittedSearch(search.trim());
  }

  return (
    <section className="flex h-[360px] flex-col overflow-hidden rounded-xl border border-fog-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex gap-2 mb-2 items-center">
        <SearchIcon className="size-4" />
        <p className="font-semibold">Search Parcels</p>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <InputGroup className="h-10 min-w-0 flex-1 rounded-lg border-fog-200 bg-fog-50">
          <InputGroupAddon align="inline-start">
            <SearchIcon className="size-5 text-ocean-500" />
          </InputGroupAddon>

          <InputGroupInput
            placeholder="Enter tracking code or phone number..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="text-sm text-ocean-800 placeholder:text-fog-500"
          />
        </InputGroup>

        <button
          type="button"
          onClick={handleSearch}
          disabled={!search.trim()}
          className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-coral-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-coral-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Serach
        </button>
      </div>

      <div className="flex justify-between items-center bg-fog-400 rounded-sm mt-2 p-2">
        <p className="font-semibold">Search results</p>
        <div className="bg-ocean-100 rounded-md p-2">
          <p className="text-ocean-800 text-sm font-semibold">
            {filteredParcels.length} results
          </p>
        </div>
      </div>
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-lg border border-fog-200">
        {!submittedSearch && (
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-4 text-center">
            <div className="mb-2 flex size-7 items-center justify-center rounded-full bg-fog-100">
              <PackageSearch className="size-8 text-ocean-700" />
            </div>

            <h3 className="font-semibold text-ocean-800">
              Search for a parcel
            </h3>

            <p className="mt-1 text-xs text-fog-600">
              Your parcel information will appear here.
            </p>
          </div>
        )}
        {submittedSearch && (
          <div>
            {filteredParcels.length > 0 ? (
              <div className="divide-y divide-fog-100">
                {filteredParcels.map((parcel) => (
                  <div
                    key={parcel.id}
                    className="p-4 transition-colors hover:bg-fog-50"
                  >
                    {/* Tracking code and status */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-fog-500">Tracking code</p>
                        <p className="mt-1 font-semibold tracking-wide text-ocean-800">
                          {parcel.trackingCode}
                        </p>
                      </div>

                      <Badge
                        variant="outline"
                        className={getStatusStyle(parcel.status)}
                      >
                        {parcel.status.replaceAll("_", " ")}
                      </Badge>
                    </div>

                    {/* Sender and receiver */}
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-medium text-fog-500">
                          <UserRound className="size-3.5" />
                          SENDER
                        </div>

                        <p className="mt-1 truncate text-sm font-medium text-ocean-800">
                          {parcel.senderName}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-fog-600">
                          <Phone className="size-3" />
                          {parcel.senderPhone}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-medium text-fog-500">
                          <UserRound className="size-3.5" />
                          RECEIVER
                        </div>

                        <p className="mt-1 truncate text-sm font-medium text-ocean-800">
                          {parcel.receiverName}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-fog-600">
                          <Phone className="size-3" />
                          {parcel.receiverPhone}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="p-5 text-center text-sm text-fog-600">
                No parcels matching "{search}" found.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
