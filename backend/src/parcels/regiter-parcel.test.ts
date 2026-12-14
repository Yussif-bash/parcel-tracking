import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { pool } from "../db.ts";
import {
  TripNotFondError,
  TripStateError,
  createTrip,
  departTrip,
  getTripDetails,
} from "../trips/trip-repository.ts";
import { createUser } from "../users/user-repository.ts";
import { registerParcel } from "./register-parcels.ts";

let driverId: string;

const unknownId = "01a20fa1-d727-7b71-a40c-e88ac5d364dd";

const input = {
  senderName: "Ama Mensah",
  senderPhone: "+233241234567",
  receiverName: "Kojo Boateng",
  receiverPhone: "+233201234567",
  description: "Box of books",
};
async function notificationsFor(parcelId: string) {
  const result = await pool.query<{
    event: string;
    status: string;
    to_phone: string;
    body: string;
  }>(
    "SELECT event, status, to_phone, body FROM notifications WHERE parcel_id = $1",
    [parcelId],
  );
  return result.rows;
}

async function parcelCount(): Promise<number> {
  const result = await pool.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM parcels",
  );
  return result.rows[0]!.n;
}

beforeEach(async () => {
  await pool.query("TRUNCATE parcels, users CASCADE");
  const driver = await createUser(
    { name: "Kwame Driver", phone: "+233200000001", role: "DRIVER" },
    "hash-value",
  );
  driverId = driver.id;
});

afterAll(async () => {
  await pool.end();
});

describe("registerParcel", () => {
  it("saves the parcel and loads it onto the trip in one go", async () => {
    const trip = await createTrip({
      driverId,
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });

    const parcel = await registerParcel(input, trip.id);

    expect(parcel.tripId).toBe(trip.id);
    expect(parcel.status).toBe("REGISTERED");
    expect((await getTripDetails(trip.id))?.parcelCount).toBe(1);
  });

  it("saves nothing when the trip has already left", async () => {
    const trip = await createTrip({
      driverId,
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });
    await departTrip(trip.id);

    await expect(registerParcel(input, trip.id)).rejects.toThrow(
      TripStateError,
    );
    expect(await parcelCount()).toBe(0);
  });

  it("saves nothing for a trip that does not exist", async () => {
    await expect(registerParcel(input, unknownId)).rejects.toThrow(
      TripNotFondError,
    );
    expect(await parcelCount()).toBe(0);
  });

  it("queues the registered text for the receiver, without the description", async () => {
    const trip = await createTrip({
      driverId,
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });

    const parcel = await registerParcel(input, trip.id);

    const [message] = await notificationsFor(parcel.id);
    expect(message?.event).toBe("REGISTERED");
    expect(message?.status).toBe("PENDING");
    expect(message?.to_phone).toBe("+233201234567");
    expect(message?.body).toContain(parcel.trackingCode);
    expect(message?.body).toContain("Ama Mensah");
    expect(message?.body).not.toContain("Box of books");
  });

  it("queues nothing when the registration is undone", async () => {
    const trip = await createTrip({
      driverId,
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });
    await departTrip(trip.id);

    await expect(registerParcel(input, trip.id)).rejects.toThrow(
      TripStateError,
    );

    const count = await pool.query<{ n: number }>(
      "SELECT count(*)::int AS n FROM notifications",
    );
    expect(count.rows[0]!.n).toBe(0);
  });

  it("registers a parcel with no vehicle and still queues the text", async () => {
    const parcel = await registerParcel(input);

    expect(parcel.tripId).toBeNull();
    expect(await notificationsFor(parcel.id)).toHaveLength(1);
  });

  it("records a fee paid by the sender at registration, with who and when", async () => {
    const cashier = await createUser(
      { name: "Ama Cashier", phone: "+233200000005", role: "CASHIER" },
      "hash-value",
    );

    const parcel = await registerParcel(input, undefined, cashier.id, {
      pricePesewas: 2500,
      paymentStatus: "PAID",
    });

    expect(parcel.pricePesewas).toBe(2500);
    expect(parcel.paymentStatus).toBe("PAID");
    expect(parcel.paidBy).toBe(cashier.id);
    expect(parcel.paidAt).toBeInstanceOf(Date);
  });

  it("leaves a fee that the receiver will pay as unpaid, with nobody recorded as paying", async () => {
    const parcel = await registerParcel(input, undefined, undefined, {
      pricePesewas: 2500,
      paymentStatus: "UNPAID",
    });

    expect(parcel.pricePesewas).toBe(2500);
    expect(parcel.paymentStatus).toBe("UNPAID");
    expect(parcel.paidBy).toBeNull();
    expect(parcel.paidAt).toBeNull();
  });
});
