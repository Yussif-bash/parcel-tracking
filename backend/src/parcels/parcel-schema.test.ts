import { describe, expect, it } from "vitest";
import { createParcelSchema } from "./parcel-schema.ts";
import { registerParcelSchema } from "./parcel-schema.ts";

const valid = {
  senderName: "Ama Mensah",
  senderPhone: "0241234567",
  receiverName: "Kojo Boateng",
  receiverPhone: "+233201234567",
  description: "Box of books",
};

describe("createParcelSchema", () => {
  it("accepts a valid parcel and trims text", () => {
    const parcel = createParcelSchema.parse({
      ...valid,
      senderName: "  Ama Mensah  ",
    });
    expect(parcel.senderName).toBe("Ama Mensah");
  });

  it("converts a local Ghana number to international format", () => {
    expect(createParcelSchema.parse(valid).senderPhone).toBe("+233241234567");
  });

  it("removes spaces from an international number", () => {
    const parcel = createParcelSchema.parse({
      ...valid,
      receiverPhone: "+233 20 123 4567",
    });
    expect(parcel.receiverPhone).toBe("+233201234567");
  });

  it("rejects invalid phone numbers", () => {
    for (const phone of ["12345", "abc", "0241234", "+0123456789"]) {
      expect(
        createParcelSchema.safeParse({ ...valid, senderPhone: phone }).success,
      ).toBe(false);
    }
  });

  it("rejects empty names and descriptions", () => {
    expect(
      createParcelSchema.safeParse({ ...valid, senderName: "   " }).success,
    ).toBe(false);
    expect(
      createParcelSchema.safeParse({ ...valid, description: "" }).success,
    ).toBe(false);
  });

  it("rejects a description over 300 characters", () => {
    const tooLong = { ...valid, description: "x".repeat(301) };
    expect(createParcelSchema.safeParse(tooLong).success).toBe(false);
  });

  it("gives a friendly message when fields are missing", () => {
    const result = createParcelSchema.safeParse({});
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((issue) => issue.message);
    expect(messages).toContain("Name is required");
    expect(messages).toContain("Phone number is required");
    expect(messages).toContain("Description is required");
  });
});

describe("registerParcelSchema fee", () => {
  it("turns the fee typed in cedis into whole pesewas", () => {
    const pesewas = (price: string) =>
      registerParcelSchema.parse({ ...valid, price, whoPays: "SENDER" }).price;

    expect(pesewas("25")).toBe(2500);
    expect(pesewas("25.5")).toBe(2550);
    expect(pesewas("25.05")).toBe(2505);
    expect(pesewas("0")).toBe(0);
    expect(pesewas(" 120.00 ")).toBe(12000);
  });

  it("rejects amounts that are not money", () => {
    for (const price of ["", "abc", "-5", "25.555", "1,000", "12345678"]) {
      expect(
        registerParcelSchema.safeParse({ ...valid, price, whoPays: "SENDER" })
          .success,
      ).toBe(false);
    }
  });

  it("asks for the fee and who pays it", () => {
    const messages = registerParcelSchema
      .safeParse(valid)
      .error?.issues.map((issue) => issue.message);
    expect(messages).toContain("Fee is required");
    expect(messages).toContain("Choose who pays the fee");
  });
});
