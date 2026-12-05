import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { pool } from "../db.ts";
import { createParcel } from "../parcels/parcel-repository.ts";
import {
  enqueueNotification,
  type NotificationEvent,
} from "./notification-repository.ts";

async function parcelId(): Promise<string> {
  const parcel = await createParcel({
    senderName: "Ama Mensah",
    senderPhone: "+233241234567",
    receiverName: "Kojo Boateng",
    receiverPhone: "+233201234567",
    description: "Box of books",
  });
  return parcel.id;
}

async function enqueue(id: string, event: NotificationEvent, body: string) {
  const client = await pool.connect();
  try {
    await enqueueNotification(client, {
      parcelId: id,
      event,
      toPhone: "+233201234567",
      body,
    });
  } finally {
    client.release();
  }
}

async function rowsFor(id: string) {
  const result = await pool.query<{
    event: string;
    status: string;
    attempts: number;
    body: string;
  }>(
    "SELECT event, status, attempts, body FROM notifications WHERE parcel_id = $1 ORDER BY event",
    [id],
  );
  return result.rows;
}

beforeEach(async () => {
  await pool.query("TRUNCATE parcels CASCADE");
});

afterAll(async () => {
  await pool.end();
});

describe("enqueueNotification", () => {
  it("stores a pending message with its text", async () => {
    const id = await parcelId();
    await enqueue(id, "REGISTERED", "Hello");

    expect(await rowsFor(id)).toEqual([
      { event: "REGISTERED", status: "PENDING", attempts: 0, body: "Hello" },
    ]);
  });

  it("ignores a second message for the same parcel and event", async () => {
    const id = await parcelId();
    await enqueue(id, "DEPARTED", "First");
    await enqueue(id, "DEPARTED", "Second");

    const rows = await rowsFor(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.body).toBe("First");
  });

  it("allows one message per event for the same parcel", async () => {
    const id = await parcelId();
    await enqueue(id, "REGISTERED", "One");
    await enqueue(id, "DEPARTED", "Two");

    expect(await rowsFor(id)).toHaveLength(2);
  });
});
