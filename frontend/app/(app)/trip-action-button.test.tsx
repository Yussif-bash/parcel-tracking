import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TripActionButton } from "./trip-action-button";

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

function reply(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
}

describe("TripActionButton", () => {
  it("asks first, then departs the trip and refreshes the page", async () => {
    reply(200, { status: "DEPARTED" });
    render(<TripActionButton tripId="trip-1" action="depart" parcelCount={3} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Depart" }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText("Depart with 3 parcels? This can't be undone.")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Yes, depart" }));

    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0]![0]).toBe("/api/trips/trip-1/depart");
    expect(fetchMock.mock.calls[0]![1].method).toBe("POST");
  });

  it("does nothing when the driver backs out", async () => {
    render(<TripActionButton tripId="trip-1" action="depart" parcelCount={1} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Depart" }));
    await user.click(screen.getByRole("button", { name: "Not yet" }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Depart" })).toBeTruthy();
  });

  it("shows the backend's message when the action is refused", async () => {
    reply(409, { error: "Only a trip that is on the road can arrive" });
    render(<TripActionButton tripId="trip-1" action="arrive" parcelCount={2} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Arrived" }));
    await user.click(screen.getByRole("button", { name: "Yes, arrived" }));

    expect((await screen.findByRole("alert")).textContent).toContain("on the road");
    expect(refresh).not.toHaveBeenCalled();
  });
});