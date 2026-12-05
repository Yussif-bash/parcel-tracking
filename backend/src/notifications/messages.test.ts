import { describe, it, expect } from "vitest";
import {
  arrivedMessage,
  registeredMessage,
  departedMessage,
  shorten,
} from "./messages.ts";

describe("shorten", () => {
  it("keeps short text and cuts long text with a full stop", () => {
    expect(shorten("Kojo", 10)).toBe("Kojo");
    expect(shorten("Abcdefghijklmnopqrstuvwxyz", 10)).toBe("Abcdefghi.");
  });
});

describe("messages", () => {
  it("registered text names the sender, the station and the code", () => {
    expect(
      registeredMessage({
        station: "PROTOA Koforidua",
        senderName: "Ama Mensah",
        trackingCode: "PT-K7M2X9",
      }),
    ).toBe(
      "A parcel from Ama Mensah is registered at PROTOA Koforidua. Code PT-K7M2X9. We will text you when it leaves and when it arrives. ",
    );
  });

  it("departed text names the destination and the vehicle", () => {
    expect(
      departedMessage({
        station: "PROTOA Koforidua",
        trackingCode: "PT-K7M2X9",
        destination: "Accra",
        vehicleNumber: "GR-1234-22",
      }),
    ).toBe(
      "Your parcel PT-K7M2X9 has left PROTOA Koforidua for Accra on GR-1234-22. We will text you when it arrives.",
    );
  });

  it("arrived text names the destination", () => {
    expect(
      arrivedMessage({ trackingCode: "PT-K7M2X9", destination: "Accra" }),
    ).toBe(
      "Your parcel PT-K7M2X9 has arrived at Accra. Please bring your tracking code and vehicle number to collect it.",
    );
  });

  it("every message fits one 160-character text, even with the longest names", () => {
    const long = "x".repeat(60);
    const code = "PT-K7M2X9";

    expect(
      registeredMessage({ station: long, senderName: long, trackingCode: code })
        .length,
    ).toBeLessThanOrEqual(160);
    expect(
      departedMessage({
        station: long,
        trackingCode: code,
        destination: long,
        vehicleNumber: long,
      }).length,
    ).toBeLessThanOrEqual(160);
    expect(
      arrivedMessage({ trackingCode: code, destination: long }).length,
    ).toBeLessThanOrEqual(160);
  });
});
