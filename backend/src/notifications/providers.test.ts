import { afterEach, describe, expect, it, vi } from "vitest";
import { getSmsProvider } from "./providers.ts";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("getSmsProvider", () => {
  it("uses the console provider by default, which prints the text", async () => {
    vi.stubEnv("SMS_PROVIDER", "");
    const log = vi.spyOn(console, "log").mockImplementation(() => {});

    const result = await getSmsProvider().send({
      to: "+233201234567",
      body: "Hello",
    });

    expect(log).toHaveBeenCalledWith(expect.stringContaining("+233201234567"));
    expect(result.providerMessageId).toMatch(/^console-/);
  });

  it("refuses a provider name it does not know", () => {
    vi.stubEnv("SMS_PROVIDER", "carrier-pigeon");
    expect(() => getSmsProvider()).toThrow(/Unknown SMS_PROVIDER/);
  });
});
