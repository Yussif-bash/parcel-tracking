import { afterEach, describe, expect, it, vi } from "vitest";
import { getSmsProvider } from "./providers.ts";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("getSmsProvider", () => {
  it("uses the console provider by default, which prints the text", async () => {
    vi.stubEnv("SMS_PROVIDER", "");
    vi.stubEnv("SMS_ALLOWED_NUMBERS", "");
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

  it("only texts the numbers in SMS_ALLOWED_NUMBERS when it is set", async () => {
    vi.stubEnv("SMS_PROVIDER", "console");
    vi.stubEnv("SMS_ALLOWED_NUMBERS", "0241234567");
    vi.spyOn(console, "log").mockImplementation(() => {});

    const provider = getSmsProvider();

    await expect(
      provider.send({ to: "+233241234567", body: "Hi" }),
    ).resolves.toBeTruthy();
    await expect(
      provider.send({ to: "+233201234567", body: "Hi" }),
    ).rejects.toThrow(/SMS_ALLOWED_NUMBERS/);
  });

  it("will not start the SasuSync provider without its settings", () => {
    vi.stubEnv("SMS_PROVIDER", "sasusync");
    vi.stubEnv("SMS_ALLOWED_NUMBERS", "");
    vi.stubEnv("SASUSYNC_API_KEY", "");

    expect(() => getSmsProvider()).toThrow(/SASUSYNC_API_KEY/);
  });

  it("builds the SasuSync provider when its settings are present", () => {
    vi.stubEnv("SMS_PROVIDER", "sasusync");
    vi.stubEnv("SMS_ALLOWED_NUMBERS", "");
    vi.stubEnv("SASUSYNC_API_KEY", "key");
    vi.stubEnv("SASUSYNC_SEND_URL", "https://sms.example.test/send");
    vi.stubEnv("SMS_SENDER", "PROTOA");

    expect(typeof getSmsProvider().send).toBe("function");
  });
});
