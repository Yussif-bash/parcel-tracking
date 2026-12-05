import type { SmsProvider } from "./provider.ts";

export const consoleProvider: SmsProvider = {
  async send({ to, body }) {
    console.log(`[SMS] to ${to}: ${body}`);
    return { providerMessageId: `console-${Date.now()}` };
  },
};
