import { PermanentSendError, type SmsProvider } from "./provider.ts";

export type SasuSyncSettings = {
  apiKey: string;
  sender: string;
  sendUrl: string;
};
type Fetch = (url: string, init: RequestInit) => Promise<Response>;

// The request itself is wrong (bad number, bad format), so sending it again cannot help.
// Anything else (rate limits, server errors, key or balance problems) is worth another try later,
// so a fixed key or a topped-up balance lets the waiting texts go out.

const PERMANENT_STATUSES = new Set([400, 403, 404, 409, 422]);

export function createSasuSyncProvider(
  settings: SasuSyncSettings,
  fetchFn: Fetch = fetch,
): SmsProvider {
  return {
    async send({ to, body, reference }) {
      let response: Response;

      try {
        response = await fetchFn(settings.sendUrl, {
          method: "POST",
          headers: {
            "X-API-Key": settings.apiKey,
            "Content-Type": "application/json",
            ...(reference ? { "Idempotency-Key": reference } : {}),
          },
          body: JSON.stringify({
            sender: settings.sender,
            recipients: [to],
            message: body,
            ...(reference ? { metadata: { notificationId: reference } } : {}),
          }),
          signal: AbortSignal.timeout(10_000),
        });
      } catch (error) {
        // No answer in 10 seconds, or the network is down: worth trying again later.
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`Could not reach SasuSync: ${reason}`);
      }

      const text = await response.text();
      const data = parseJson(text);

      if (!response.ok) {
        const reason =
          typeof data?.detail === "string" ? data.detail : text.slice(0, 300);
        const message = `SasuSync answered ${response.status}: ${reason}`;
        throw PERMANENT_STATUSES.has(response.status)
          ? new PermanentSendError(message)
          : new Error(message);
      }

      if (data?.success === false) {
        const reason = data.detail ?? data.message ?? text.slice(0, 300);
        throw new Error(`SasuSync did not accept the text: ${reason}`);
      }

      const taskId = data?.task_id ?? data?.data?.task_id;
      return {
        providerMessageId: typeof taskId === "string" ? taskId : "unknown",
      };
    },
  };
}

function parseJson(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
