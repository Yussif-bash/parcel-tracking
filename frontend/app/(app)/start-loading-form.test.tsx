import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StartLoadingForm } from "./start-loading-form";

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

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Vehicle number"), "GR-1234-22");
  await user.type(screen.getByLabelText("Destination"), "Kumasi");
  await user.click(screen.getByRole("button", { name: "I'm loading" }));
}

describe("StartLoadingForm", () => {
  it("sends the vehicle and destination, with no driver, then refreshes the page", async () => {
    reply(201, { id: "trip-1" });
    render(<StartLoadingForm />);
    await fillAndSubmit();

    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0]![0]).toBe("/api/trips");
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });
  });

  it("shows the message when the driver is already loading", async () => {
    reply(409, { error: "A vehicle is already loading for this driver" });
    render(<StartLoadingForm />);
    await fillAndSubmit();

    expect((await screen.findByRole("alert")).textContent).toContain("already loading");
  });
});