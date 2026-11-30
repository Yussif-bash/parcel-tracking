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

async function parcelCount(): Promise<number> {
  const result = await pool.query<{ n: number }>("SELECT count(*)::int AS n FROM parcels");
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
    const trip = await createTrip({ driverId, vehicleNumber: "GR-1234-22", destination: "Kumasi" });

    const parcel = await registerParcel(input, trip.id);

    expect(parcel.tripId).toBe(trip.id);
    expect(parcel.status).toBe("REGISTERED");
    expect((await getTripDetails(trip.id))?.parcelCount).toBe(1);
  });

  it("saves nothing when the trip has already left", async () => {
    const trip = await createTrip({ driverId, vehicleNumber: "GR-1234-22", destination: "Kumasi" });
    await departTrip(trip.id);

    await expect(registerParcel(input, trip.id)).rejects.toThrow(TripStateError);
    expect(await parcelCount()).toBe(0);
  });

  it("saves nothing for a trip that does not exist", async () => {
    await expect(registerParcel(input, unknownId)).rejects.toThrow(TripNotFondError);
    expect(await parcelCount()).toBe(0);
  });
});