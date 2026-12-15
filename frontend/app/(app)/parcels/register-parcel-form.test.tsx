import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RegisterParcelForm } from "./register-parcel-form";

const push = vi.fn();
const refresh = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));

const fetchMock = vi.fn();

const drivers = [
  { id: "driver-1", name: "Kwame Driver", phone: "+233200000001" },
];

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };

  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function reply(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce(
    new Response(JSON.stringify(body), { status }),
  );
}

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Register parcel" }));

  await user.type(screen.getByLabelText("Sender Name"), "Ama Mensah");
  await user.type(screen.getByLabelText("Sender Phone"), "0241234567");
  await user.type(screen.getByLabelText("Receiver Name"), "Kojo Boateng");
  await user.type(screen.getByLabelText("Receiver Phone"), "0201234567");
  await user.type(screen.getByLabelText("Description"), "Box of books");
  await user.type(screen.getByLabelText("Delivery fee (GH₵)"), "25");
  await user.click(screen.getByRole("radio", { name: /Sender Pays/ }));
}

describe("RegisterParcelForm", () => {
  it("sends the details, shows the tracking code, and clears the form", async () => {
    reply(201, { trackingCode: "PT-K7M2X9", receiverName: "Kojo Boateng" });
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    expect((await screen.findByRole("status")).textContent).toContain(
      "PT-K7M2X9",
    );

    const [url, options] = fetchMock.mock.calls[0]!;
    expect(url).toBe("/api/parcels");
    expect(JSON.parse(options.body)).toEqual({
      senderName: "Ama Mensah",
      senderPhone: "0241234567",
      receiverName: "Kojo Boateng",
      receiverPhone: "0201234567",
      description: "Box of books",
      price: "25",
      whoPays: "SENDER",
    });

    expect(
      (screen.getByLabelText("Sender Name") as HTMLInputElement).value,
    ).toBe("");
    expect(refresh).toHaveBeenCalled();
  });

  it("shows each field's message and marks the field invalid", async () => {
    reply(400, {
      error: "Invalid parcel",
      details: [
        {
          field: "senderPhone",
          message: "Enter a phone number like 0241234567",
        },
        { field: "description", message: "Description is required" },
      ],
    });
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    expect(
      await screen.findByText("Enter a phone number like 0241234567"),
    ).toBeTruthy();
    expect(screen.getByText("Description is required")).toBeTruthy();
    expect(
      screen.getByLabelText("Sender Phone").getAttribute("aria-invalid"),
    ).toBe("true");
    expect(
      screen.getByLabelText("Receiver Name").getAttribute("aria-invalid"),
    ).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("keeps what was typed when the server rejects the parcel", async () => {
    reply(400, {
      details: [
        {
          field: "senderPhone",
          message: "Enter a phone number like 0241234567",
        },
      ],
    });
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    await screen.findByText("Enter a phone number like 0241234567");
    expect(
      (screen.getByLabelText("Receiver Name") as HTMLInputElement).value,
    ).toBe("Kojo Boateng");
  });

  it("sends the person to the login page when the session has ended", async () => {
    reply(401, { error: "Please log in" });
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/login"));
  });

  it("explains when the server cannot be reached", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Could not reach the server",
    );
  });
});

const loadingTrips = [
  {
    id: "trip-1",
    driverId: "driver-1",
    driverName: "Kwame Driver",
    vehicleNumber: "GR-1234-22",
    destination: "Kumasi",
    status: "PLANNED" as const,
    createdAt: "2026-11-28T08:00:00.000Z",
    departedAt: null,
    arrivedAt: null,
    parcelCount: 2,
  },
];

async function fillDetails() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Register parcel" }));

  await user.type(screen.getByLabelText("Sender Name"), "Ama Mensah");
  await user.type(screen.getByLabelText("Sender Phone"), "0241234567");
  await user.type(screen.getByLabelText("Receiver Name"), "Kojo Boateng");
  await user.type(screen.getByLabelText("Receiver Phone"), "0201234567");
  await user.type(screen.getByLabelText("Description"), "Box of books");
  await user.type(screen.getByLabelText("Delivery fee (GH₵)"), "25");
  await user.click(screen.getByRole("radio", { name: /Sender Pays/ }));
  return user;
}

describe("RegisterParcelForm with loading vehicles", () => {
  it("shows the loading vehicles and makes the cashier choose one", async () => {
    render(<RegisterParcelForm loadingTrips={loadingTrips} drivers={[]} />);
    const user = await fillDetails();

    expect(screen.getByRole("radio", { name: /Kumasi/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Register parcel" }));

    expect(
      await screen.findByText(/Choose the vehicle this parcel goes on/),
    ).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the chosen vehicle with the parcel and says where it went", async () => {
    reply(201, { trackingCode: "PT-K7M2X9", receiverName: "Kojo Boateng" });
    render(<RegisterParcelForm loadingTrips={loadingTrips} drivers={[]} />);
    const user = await fillDetails();

    await user.click(screen.getByRole("radio", { name: /Kumasi/ }));
    await user.click(screen.getByRole("button", { name: "Register parcel" }));

    expect((await screen.findByRole("status")).textContent).toContain(
      "Kumasi · GR-1234-22",
    );
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).tripId).toBe("trip-1");
  });

  it("registers without a vehicle when No vehicle yet is chosen", async () => {
    reply(201, { trackingCode: "PT-K7M2X9", receiverName: "Kojo Boateng" });
    render(<RegisterParcelForm loadingTrips={loadingTrips} drivers={[]} />);
    const user = await fillDetails();

    await user.click(screen.getByRole("radio", { name: /No vehicle yet/ }));
    await user.click(screen.getByRole("button", { name: "Register parcel" }));

    await screen.findByRole("status");
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).not.toHaveProperty(
      "tripId",
    );
  });

  it("offers to create a trip when no vehicle is loading", async () => {
    render(<RegisterParcelForm loadingTrips={[]} drivers={drivers} />);

    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Register a parcel" }));

    expect(screen.getByText("No vehicle is loading")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Create a trip" }));

    expect(screen.getByLabelText("Vehicle number")).toBeTruthy();
  });
});

describe("RegisterParcelForm for a driver", () => {
  it("has no vehicle picker and registers onto the driver's own trip", async () => {
    reply(201, { trackingCode: "PT-K7M2X9", receiverName: "Kojo Boateng" });
    render(
      <RegisterParcelForm
        loadingTrips={[]}
        drivers={[]}
        ownTrip={loadingTrips[0]}
      />,
    );

    expect(screen.queryByText("No vehicle is loading")).toBeNull();
    expect(screen.queryByText("Goes on")).toBeNull();

    const user = await fillDetails();
    await user.click(screen.getByRole("button", { name: "Register parcel" }));

    expect((await screen.findByRole("status")).textContent).toContain(
      "Kumasi · GR-1234-22",
    );
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).tripId).toBe("trip-1");
  });
});

describe("RegisterParcelForm fee", () => {
  it("shows the fee and who pays it once the parcel is registered", async () => {
    reply(201, {
      trackingCode: "PT-K7M2X9",
      receiverName: "Kojo Boateng",
      pricePesewas: 2500,
      paymentStatus: "UNPAID",
    });
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    const box = await screen.findByRole("status");
    expect(box.textContent).toContain("GH₵25.00");
    expect(box.textContent).toContain("to be paid by the receiver");
  });

  it("shows the messages under the fee fields and marks the fee invalid", async () => {
    reply(400, {
      details: [
        { field: "price", message: "Enter an amount like 25 or 25.50" },
        { field: "whoPays", message: "Choose who pays the fee" },
      ],
    });
    render(<RegisterParcelForm loadingTrips={[]} drivers={[]} />);
    await fillAndSubmit();

    expect(
      await screen.findByText("Enter an amount like 25 or 25.50"),
    ).toBeTruthy();
    expect(screen.getByText("Choose who pays the fee")).toBeTruthy();
    expect(
      screen.getByLabelText("Delivery fee (GH₵)").getAttribute("aria-invalid"),
    ).toBe("true");
  });
});
