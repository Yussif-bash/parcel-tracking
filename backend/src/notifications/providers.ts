import { phoneSchema } from "../validation/phone.ts";
import { onlyTo } from "./allowlist-provider.ts";
import { consoleProvider } from "./console-provider.ts";
import type { SmsProvider } from "./provider.ts";
import { createSasuSyncProvider } from "./sasusync-provider.ts";

function requireSetting(name: string): string {
  const value = process.env[name]?.trim();
  if (!value)
    throw new Error(`${name} is not set. Add it to .env (see .env.example).`);
  return value;
}

function chooseProvider(name: string): SmsProvider {
  if (name === "console") return consoleProvider;
  if (name === "sasusync") {
    return createSasuSyncProvider({
      apiKey: requireSetting("SASUSYNC_API_KEY"),
      sender: requireSetting("SMS_SENDER"),
      sendUrl: requireSetting("SASUSYNC_SEND_URL"),
    });
  }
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
