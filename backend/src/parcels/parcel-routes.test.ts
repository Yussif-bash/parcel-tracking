import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { pool } from "../db.ts";
import {
  sessionCookieForTest,
  startTestServer,
  loginAs,
} from "../test-helper.ts";
import { createTrip, departTrip } from "../trips/trip-repository.ts";

let closeServer: () => void;
let baseUrl: string;
let cookie: string;

beforeAll(async () => {
  const server = await startTestServer();
  baseUrl = server.baseUrl;
  closeServer = server.close;
});

beforeEach(async () => {
  await pool.query("TRUNCATE parcels, users CASCADE");
  cookie = await sessionCookieForTest("CASHIER");
});

afterAll(async () => {
  closeServer();
  await pool.end();
});

const validParcel = {
  senderName: "Ama Mensah",
  senderPhone: "0241234567",
  receiverName: "Kojo Boateng",
  receiverPhone: "0201234567",
  price: "25.00",
  whoPays: "SENDER",
  description: "Box of books",
};

function post(body: unknown, cookieHeader: string | undefined = cookie) {
  return fetch(`${baseUrl}/parcels`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(body),
  });
}

function get(cookieHeader: string | undefined = cookie) {
  return fetch(
    `${baseUrl}/parcels`,
    cookieHeader ? { headers: { Cookie: cookieHeader } } : {},
  );
}

describe("POST /parcels", () => {
  it("creates a parcel and returns 201", async () => {
    const response = await post(validParcel);
    expect(response.status).toBe(201);

    const parcel = await response.json();
    expect(parcel.trackingCode).toMatch(/^PT-[A-HJKMNP-Z2-9]{6}$/);
    expect(parcel.status).toBe("REGISTERED");
    expect(parcel.senderPhone).toBe("+233241234567");
  });

  it("returns 400 with a message for each invalid field", async () => {
    const response = await post({
      ...validParcel,
      senderPhone: "123",
      description: "",
    });
    expect(response.status).toBe(400);
    const body = await response.json();
    const fields = body.details.map(
      (detail: { field: string }) => detail.field,
    );
    expect(fields).toContain("senderPhone");
    expect(fields).toContain("description");
  });

  it("returns 400 when the body is not valid JSON", async () => {
    const response = await fetch(`${baseUrl}/parcels`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: "{not json",
    });
    expect(response.status).toBe(400);
  });

  it("returns 400 when the body is missing", async () => {
    const response = await fetch(`${baseUrl}/parcels`, {
      method: "POST",
      headers: { Cookie: cookie },
    });
    expect(response.status).toBe(400);
  });
});

describe("GET /parcels", () => {
  it("returns an empty list when there are no parcels", async () => {
    const response = await get();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
  });

  it("lists parcels newest first", async () => {
    for (const name of ["First", "Second", "Third"]) {
      await post({ ...validParcel, receiverName: name });
    }

    const parcels = await (await get()).json();
    expect(
      parcels.map((parcel: { receiverName: string }) => parcel.receiverName),
    ).toEqual(["Third", "Second", "First"]);
  });
});

describe("access control", () => {
  it("returns 401 when nobody is logged in", async () => {
    expect((await get("undefined")).status).toBe(401);
    expect((await post(validParcel, "undefined")).status).toBe(401);
  });

  it("returns 401 for a session token that does not exist", async () => {
    expect((await get("session=not-a-real-token")).status).toBe(401);
  });
});

describe("registering onto a vehicle", () => {
  async function loadingTrip() {
    const driver = await loginAs("DRIVER");
    return createTrip({
      driverId: driver.userId,
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });
  }

  it("puts the new parcel on the chosen loading vehicle", async () => {
    const trip = await loadingTrip();

    const response = await post({ ...validParcel, tripId: trip.id });

    expect(response.status).toBe(201);
    expect((await response.json()).tripId).toBe(trip.id);
  });

  it("returns 400 on the vehicle field when it has already left, and saves nothing", async () => {
    const trip = await loadingTrip();
    await departTrip(trip.id);

    const response = await post({ ...validParcel, tripId: trip.id });

    expect(response.status).toBe(400);
    expect((await response.json()).details[0].field).toBe("tripId");
    expect(await (await get()).json()).toEqual([]);
  });

  it("returns 400 when the vehicle id is not valid", async () => {
    const response = await post({ ...validParcel, tripId: "banana" });
    expect(response.status).toBe(400);
  });
});

describe("as a driver", () => {
  async function loadingDriver() {
    const driver = await loginAs("DRIVER");
    const trip = await createTrip({
      driverId: driver.userId,
      vehicleNumber: "GR-1234-22",
      destination: "Kumasi",
    });
    return { ...driver, trip };
  }

  it("registers a parcel onto their own loading vehicle", async () => {
    const driver = await loadingDriver();

    const response = await post(validParcel, driver.cookie);

    expect(response.status).toBe(201);
    const parcel = await response.json();
    expect(parcel.tripId).toBe(driver.trip.id);
    expect(parcel.registeredBy).toBe(driver.userId);
  });

  it("has to start loading first", async () => {
    const driver = await loginAs("DRIVER");

    const response = await post(validParcel, driver.cookie);

    expect(response.status).toBe(400);
    expect((await response.json()).details[0].field).toBe("tripId");
  });

  it("cannot put a parcel on another driver's vehicle", async () => {
    const mine = await loadingDriver();
    const other = await loadingDriver();

    const response = await post(
      { ...validParcel, tripId: other.trip.id },
      mine.cookie,
    );

    expect((await response.json()).tripId).toBe(mine.trip.id);
  });

  it("only sees parcels on their own trip or registered by them", async () => {
    const mine = await loadingDriver();
    const other = await loadingDriver();
    await post({ ...validParcel, receiverName: "Mine" }, mine.cookie);
    await post({ ...validParcel, receiverName: "Theirs" }, other.cookie);
    await post({ ...validParcel, receiverName: "Counter" });

    const seen = await (await get(mine.cookie)).json();

    expect(
      seen.map((parcel: { receiverName: string }) => parcel.receiverName),
    ).toEqual(["Mine"]);
  });
});

describe("delivery fee", () => {
  it("stores the fee in pesewas and records the sender paying now", async () => {
    const response = await post({
      ...validParcel,
      price: "25.50",
      whoPays: "SENDER",
    });

    expect(response.status).toBe(201);
    const parcel = await response.json();
    expect(parcel.pricePesewas).toBe(2550);
    expect(parcel.paymentStatus).toBe("PAID");
    expect(parcel.paidBy).not.toBeNull();
  });

  it("leaves it unpaid when the receiver pays later", async () => {
    const response = await post({ ...validParcel, whoPays: "RECEIVER" });

    const parcel = await response.json();
    expect(parcel.paymentStatus).toBe("UNPAID");
    expect(parcel.paidBy).toBeNull();
    expect(parcel.paidAt).toBeNull();
  });

  it("returns 400 naming the fee fields when they are missing", async () => {
    const withoutFee: Record<string, unknown> = { ...validParcel };
    delete withoutFee.price;
    delete withoutFee.whoPays;

    const response = await post(withoutFee);

    expect(response.status).toBe(400);
    const fields = (await response.json()).details.map(
      (detail: { field: string }) => detail.field,
    );
    expect(fields).toEqual(expect.arrayContaining(["price", "whoPays"]));
  });
});
