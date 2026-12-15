import { describe, expect, it } from "vitest";
import { formatCedis } from "./money";

describe("formatCedis", () => {
  it("shows whole pesewas as cedis with two decimals", () => {
    expect(formatCedis(2500)).toBe("GH₵25.00");
    expect(formatCedis(2550)).toBe("GH₵25.50");
  });

  it("handles amounts under one cedi, and zero", () => {
    expect(formatCedis(5)).toBe("GH₵0.05");
    expect(formatCedis(0)).toBe("GH₵0.00");
  });

  it("separates thousands", () => {
    expect(formatCedis(123456)).toBe("GH₵1,234.56");
  });
});
