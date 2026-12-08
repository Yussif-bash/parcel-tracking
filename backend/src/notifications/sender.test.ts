import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { pool } from "../db.ts";
import { registerParcel } from "../parcels/register-parcels.ts";
import { sendDueNotifications } from "./sender.ts";
import { PermanentSendError } from "./provider.ts";

const input = {
  senderName: "Ama Mensah",
  senderPhone: "+233241234567",
  receiverName: "Kojo Boateng",
  receiverPhone: "+233201234567",
  description: "Box of books",
};

function fakeProvider(send = async () => ({ providerMessageId: "msg-1" })) {
  const spy = vi.fn(send);
  return { provider: { send: spy }, spy };
}

async function theRow() {
  const result = await pool.query<{
    status: string;
    attempts: number;
    last_error: string | null;
    provider_message_id: string | null;
    in_future: boolean;
  }>(
    `SELECT status, attempts, last_error, provider_message_id, next_attempts_at > now() AS in_future
       FROM notifications`,
  );
  return result.rows[0]!;
}

beforeEach(async () => {
  await pool.query("TRUNCATE parcels CASCADE");
});

afterAll(async () => {
  await pool.end();
});

describe("sendDueNotifications", () => {
  it("sends a due text and records that it was sent", async () => {
    await registerParcel(input);
    const { provider, spy } = fakeProvider();

    const result = await sendDueNotifications(provider);

    expect(result).toEqual({ sent: 1, failed: 0, retrying: 0 });
    expect(spy).toHaveBeenCalledWith({
      to: "+233201234567",
      body: expect.stringContaining("PT-"),
      reference: expect.any(String),
    });
    expect(await theRow()).toMatchObject({
      status: "SENT",
      attempts: 1,
      provider_message_id: "msg-1",
    });
  });

  it("keeps a failed text for a later retry and remembers why", async () => {
    await registerParcel(input);
    const { provider } = fakeProvider(async () => {
      throw new Error("network down");
    });

    const result = await sendDueNotifications(provider);

    expect(result).toEqual({ sent: 0, failed: 0, retrying: 1 });
    const row = await theRow();
    expect(row.status).toBe("PENDING");
    expect(row.attempts).toBe(1);
    expect(row.last_error).toContain("network down");
    expect(row.in_future).toBe(true);
  });

  it("gives up after five failed attempts, and then stops trying", async () => {
    await registerParcel(input);
    const { provider, spy } = fakeProvider(async () => {
      throw new Error("still down");
    });

    for (let attempt = 1; attempt <= 5; attempt++) {
      await pool.query("UPDATE notifications SET next_attempts_at = now()");
      await sendDueNotifications(provider);
    }
    expect(await theRow()).toMatchObject({ status: "FAILED", attempts: 5 });

    await pool.query("UPDATE notifications SET next_attempts_at = now()");
    await sendDueNotifications(provider);
    expect(spy).toHaveBeenCalledTimes(5);
  });

  it("leaves a text alone until it is due", async () => {
    await registerParcel(input);
    await pool.query(
      "UPDATE notifications SET next_attempts_at = now() + interval '1 hour'",
    );
    const { provider, spy } = fakeProvider();

    expect(await sendDueNotifications(provider)).toEqual({
      sent: 0,
      failed: 0,
      retrying: 0,
    });
    expect(spy).not.toHaveBeenCalled();
  });

  it("never sends the same text twice", async () => {
    await registerParcel(input);
    const { provider, spy } = fakeProvider();

    await sendDueNotifications(provider);
    await sendDueNotifications(provider);

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("two runs at the same moment share the work without repeating any text", async () => {
    for (let i = 0; i < 4; i++) await registerParcel(input);
    const { provider, spy } = fakeProvider();

    await Promise.all([
      sendDueNotifications(provider),
      sendDueNotifications(provider),
    ]);

    expect(spy).toHaveBeenCalledTimes(4);
    const bodies = spy.mock.calls.map((call) => JSON.stringify(call));
    expect(new Set(bodies).size).toBe(4);
  });

  it("gives up at once when the provider says retrying cannot help", async () => {
    await registerParcel(input);
    const { provider, spy } = fakeProvider(async () => {
      throw new PermanentSendError("invalid number");
    });

    const result = await sendDueNotifications(provider);

    expect(result).toEqual({ sent: 0, failed: 1, retrying: 0 });
    expect(await theRow()).toMatchObject({
      status: "FAILED",
      attempts: 1,
      last_error: "invalid number",
    });
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
