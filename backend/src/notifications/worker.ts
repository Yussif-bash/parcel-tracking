import type { SmsProvider } from "./provider.ts";
import { sendDueNotifications } from "./sender.ts";

/** Checks the outbox every few seconds. Returns a function that stops it. */
export function startNotificationWorker(
  provider: SmsProvider,
  intervalMs = 5000,
): () => void {
  let stopped = false;
  let timer: NodeJS.Timeout | undefined;

  async function tick() {
    try {
      await sendDueNotifications(provider);
    } catch (error) {
      console.error("Notification worker error", error);
    }

    if (!stopped) timer = setTimeout(tick, intervalMs);
  }

  void tick();

  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
