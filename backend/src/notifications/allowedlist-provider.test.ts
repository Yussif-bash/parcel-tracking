import { describe, expect, it, vi } from "vitest";
import { onlyTo } from "./allowlist-provider.ts";
import { PermanentSendError } from "./provider.ts";

describe("onlyTo", () => {
  it("passes texts to numbers on the list through to the provider", async () => {
    const send = vi.fn(async () => ({ providerMessageId: "msg-1" }));

    const result = await onlyTo({ send }, ["+233241234567"]).send({
      to: "+233241234567",
      body: "Hello",
    });

    expect(result.providerMessageId).toBe("msg-1");
    expect(send).toHaveBeenCalledOnce();
  });

  it("refuses any other number without calling the provider", async () => {
    const send = vi.fn(async () => ({ providerMessageId: "msg-1" }));

    await expect(
      onlyTo({ send }, ["+233241234567"]).send({
        to: "+233201234567",
        body: "Hello",
      }),
    ).rejects.toThrow(PermanentSendError);
    expect(send).not.toHaveBeenCalled();
  });
});
