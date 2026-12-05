import { consoleProvider } from "./console-provider.ts";
import type { SmsProvider } from "./provider.ts";

/** Chooses the provider from the SMS_PROVIDER setting. Only "console" exists until a real one is added. */
export function getSmsProvider(): SmsProvider {
  const name = process.env.SMS_PROVIDER || "console";
  if (name === "console") return consoleProvider;
  throw new Error(
    `Unknown SMS_PROVIDER "${name}". Use "console" until a real provider is added.`,
  );
}
