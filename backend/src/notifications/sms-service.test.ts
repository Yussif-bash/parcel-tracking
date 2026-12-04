import { describe, expect, it, vi } from "vitest";
import { SmsService } from "./sms-service.ts";
import type { SmsProvider } from "./sms-provider.ts";

describe("SmsService", () => {
  const send = vi.fn<SmsProvider["send"]>();

  const service = new SmsService({ send });

  it("sends parcel registration notification", async () => {
    await service.parcelRegistered("0241234567", "PKG-123");

    expect(send).toHaveBeenCalledWith({
      to: "0241234567",
      message:
        "Your parcel has been registered successfully. Tracking code: PKG-123.",
    });
  });

  it("sends parcel departed notification", async () => {
    await service.parcelDeparted("0241234567", "PKG-123");

    expect(send).toHaveBeenCalledWith({
      to: "0241234567",
      message:
        "Your parcel PKG-123 is now in transit",
    });
  });

  it("sends parcel arrived notification", async () => {
    await service.parcelArrived("0241234567", "PKG-123");

    expect(send).toHaveBeenCalledWith({
      to: "0241234567",
      message:
        "Your parcel PKG-123 has arrived and is ready for collection. please visit the Protoa stations.",
    });
  });
  it("sends parcel collected notification", async () => {
    await service.parcelcollected("0241234567", "PKG-123");

    expect(send).toHaveBeenCalledWith({
      to: "0241234567",
      message:
        "Your parcel PKG-123 has been collected successfully. Thank you for trusting us.",
    });
  });
});