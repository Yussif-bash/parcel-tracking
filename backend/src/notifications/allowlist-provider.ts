import { PermanentSendError, type SmsProvider } from "./provider.ts";

/**
 * Wraps a provider so it only ever texts the numbers on a list. For development and testing, so
 * test data can never text a real person. Leave the list empty in production.
 */
export function onlyTo(provider: SmsProvider, allowed: string[]): SmsProvider {
  return {
    async send(message) {
      if (!allowed.includes(message.to)) {
        throw new PermanentSendError(
          `${message.to} is not in SMS_ALLOWED_NUMBERS`,
        );
      }
      return provider.send(message);
    },
  };
}
