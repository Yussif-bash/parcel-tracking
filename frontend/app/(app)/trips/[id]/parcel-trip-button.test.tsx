import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ParcelTripButton } from "./parcel-trip-button";

const push = vi.fn();
const refresh = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function reply(status: number, body?: unknown) {
  fetchMock.mockResolvedValueOnce(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );
}

describe("ParcelTripButton", () => {
  it("adds the parcel to the trip and refreshes the page", async () => {
    reply(200, { id: "trip-1" });
    render(<ParcelTripButton tripId="trip-1" parcelId="parcel-1" mode="add" />);

    await userEvent.setup().click(screen.getByRole("button", { name: "Add" }));

    await waitFor(() => expect(refresh).toHaveBeenCalled());
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/trips/trip-1/parcels");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({ parcelIds: ["parcel-1"] });
  });

  it("removes the parcel from the trip", async () => {
    reply(204);
    render(<ParcelTripButton tripId="trip-1" parcelId="parcel-1" mode="remove" />);

    await userEvent.setup().click(screen.getByRole("button", { name: "Remove" }));

    await waitFor(() => expect(refresh).toHaveBeenCalled());
    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/trips/trip-1/parcels/parcel-1");
    expect(options.method).toBe("DELETE");
  });

  it("shows the backend's message when it is refused, and still refreshes", async () => {
    reply(409, { error: "Parcels can only be added before the trip departs" });
    render(<ParcelTripButton tripId="trip-1" parcelId="parcel-1" mode="add" />);

    await userEvent.setup().click(screen.getByRole("button", { name: "Add" }));

    expect((await screen.findByRole("alert")).textContent).toContain("before the trip departs");
    expect(refresh).toHaveBeenCalled();
  });
});