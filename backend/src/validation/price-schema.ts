import z from "zod";

/** Turns a fee typed in cedis ("25", "25.5", "25.05") into whole pesewas, with no decimal arithmetic. */
export function cedisToPesewas(text: string): number {
  const [whole = "0", fraction = ""] = text.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export const priceSchema = z
  .string({ error: "Fee is required" })
  .trim()
  .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter an amount like 25 or 25.50")
  .transform(cedisToPesewas);

export const whoPaysSchema = z.enum(["SENDER", "RECEIVER"], {
  error: "Choose who pays the fee",
});
