import { phoneSchema } from "../validation/phone.ts";
import { onlyTo } from "./allowlist-provider.ts";
import { consoleProvider } from "./console-provider.ts";
import type { SmsProvider } from "./provider.ts";

function chooseProvider(name: string): SmsProvider {
  if (name === "console") return consoleProvider;
  throw new Error(
    `Unknown SMS_PROVIDER "${name}". Use "console" until a real provider is added.`,
  );
}

/** Numbers from SMS_ALLOWED_NUMBERS, for example "0241234567,0201234567". Empty means no limit. */
function allowedNumbers(): string[] {
  return (process.env.SMS_ALLOWED_NUMBERS ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => phoneSchema.parse(entry));
}

/** The provider named in SMS_PROVIDER, limited to the allowed numbers when that list is set. */
export function getSmsProvider(): SmsProvider {
  const provider = chooseProvider(process.env.SMS_PROVIDER || "console");
  const allowed = allowedNumbers();
  return allowed.length > 0 ? onlyTo(provider, allowed) : provider;
}
