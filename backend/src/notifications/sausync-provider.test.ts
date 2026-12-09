import { describe, expect, it, vi } from "vitest";
import { PermanentSendError } from "./provider.ts";
import { createSasuSyncProvider } from "./sasusync-provider.ts";

const settings = {
  apiKey: "test-key",
  sender: "PROTOA",
  sendUrl: "https://sms.example.test/send",
};

function answer(status: number, body: unknown) {
  return vi.fn(
    async (_url: string, _init: RequestInit) =>
      new Response(typeof body === "string" ? body : JSON.stringify(body), {
        status,
      }),
  );
}

function sendWith(
  fetchFn: (url: string, init: RequestInit) => Promise<Response>,
) {
  return createSasuSyncProvider(settings, fetchFn).send({
    to: "+233201234567",
    body: "Hello",
    reference: "notification-1",
  });
}

async function failureOf(promise: Promise<unknown>): Promise<Error> {
  return promise.then(
    () => {
      throw new Error("expected the send to fail");
    },
    (error: Error) => error,
  );
}

describe("createSasuSyncProvider", () => {
  it("sends the right request", async () => {
    const fetchFn = answer(200, { success: true, task_id: "task-1" });

    await sendWith(fetchFn);

    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe("https://sms.example.test/send");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({
      "X-API-Key": "test-key",
      "Content-Type": "application/json",
      "Idempotency-Key": "notification-1",
    });
    expect(JSON.parse(init.body as string)).toEqual({
      sender: "PROTOA",
      recipients: ["+233201234567"],
      message: "Hello",
      metadata: { notificationId: "notification-1" },
    });
  });

  it("returns the provider's task id", async () => {
    const result = await sendWith(
      answer(200, { success: true, task_id: "task-1" }),
    );
    expect(result.providerMessageId).toBe("task-1");
  });

  it("still counts the text as sent when the reply has no task id", async () => {
    const result = await sendWith(answer(200, { success: true }));
    expect(result.providerMessageId).toBe("unknown");
  });

  it("treats a wrong request as a failure that retrying cannot fix", async () => {
    for (const status of [400, 403, 404, 409, 422]) {
      const error = await failureOf(sendWith(answer(status, { detail: "no" })));
      expect(error).toBeInstanceOf(PermanentSendError);
      expect(error.message).toContain(String(status));
    }
  });

  it("treats server, rate-limit, key and balance problems as worth retrying", async () => {
    for (const status of [401, 402, 429, 500, 503]) {
      const error = await failureOf(sendWith(answer(status, { detail: "no" })));
      expect(error).not.toBeInstanceOf(PermanentSendError);
      expect(error.message).toContain(String(status));
    }
  });

  it("treats a network failure as worth retrying", async () => {
    const fetchFn = vi.fn(
      async (_url: string, _init: RequestInit): Promise<Response> => {
        throw new TypeError("fetch failed");
      },
    );

    const error = await failureOf(sendWith(fetchFn));

    expect(error).not.toBeInstanceOf(PermanentSendError);
    expect(error.message).toContain("Could not reach SasuSync");
  });

  it("treats a 200 reply that says success is false as a failure", async () => {
    const error = await failureOf(
      sendWith(answer(200, { success: false, message: "no credit" })),
    );
    expect(error).not.toBeInstanceOf(PermanentSendError);
    expect(error.message).toContain("no credit");
  });

  it("reports the provider's detail text when it gives one", async () => {
    const error = await failureOf(
      sendWith(answer(402, { detail: "Not enough SMS credits" })),
    );
    expect(error.message).toContain("Not enough SMS credits");
  });

  it("sends no idempotency key when there is no reference", async () => {
    const fetchFn = answer(200, { success: true, data: { task_id: "task-1" } });

    await createSasuSyncProvider(settings, fetchFn).send({
      to: "+233201234567",
      body: "Hello",
    });

    const [, init] = fetchFn.mock.calls[0]!;
    expect(init.headers).not.toHaveProperty("Idempotency-Key");
  });
});
