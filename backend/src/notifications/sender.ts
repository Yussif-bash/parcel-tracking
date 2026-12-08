import { pool } from "../db.ts";
import { PermanentSendError, type SmsProvider } from "./provider.ts";

const MAX_ATTEMPS = 5;

// Minutes to wait after the 1st, 2nd, 3rd and 4th failed attempt.
const RETRY_MINUTES = [1, 5, 15, 60];

interface Claimed {
  id: string;
  to_phone: string;
  body: string;
  attempts: number;
}

/**
 * Sends the texts that are due. Safe to run from several places at once: each message is claimed
 * by one run only, and a claimed message that is never finished becomes due again after 2 minutes.
 */

export async function sendDueNotifications(
  provider: SmsProvider,
  limit = 20,
): Promise<{ sent: number; failed: number; retrying: number }> {
  const result = { sent: 0, failed: 0, retrying: 0 };

  // Claiming: count the attempt and push the next try 2 minutes away, so no other run picks it up.
  // SKIP LOCKED makes a run ignore rows that another run is claiming right now.

  const claimed = await pool.query<Claimed>(
    `UPDATE notifications
      SET attempts = attempts + 1,
      next_attempts_at = now() + interval '2 minutes'
    WHERE id IN (
    SELECT id from notifications
    WHERE status = 'PENDING' AND next_attempts_at <= now()
    ORDER BY next_attempts_at
    LIMIT $1
    FOR UPDATE SKIP LOCKED
    )
    RETURNING id, to_phone, body, attempts`,
    [limit],
  );

  for (const message of claimed.rows) {
    try {
      const { providerMessageId } = await provider.send({
        to: message.to_phone,
        body: message.body,
        reference: message.id,
      });
      await pool.query(
        `UPDATE notifications
            SET status = 'SENT', sent_at = now(), provider_message_id = $2, last_error = null
            WHERE id = $1
            `,
        [message.id, providerMessageId],
      );
      result.sent += 1;
      console.log("sent", result.sent);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      const giveUp =
        error instanceof PermanentSendError || message.attempts >= MAX_ATTEMPS;

      if (giveUp) {
        await pool.query(
          "UPDATE notifications SET status = 'FAILED', last_error = $2 WHERE id = $1",
          [message.id, reason],
        );
        result.failed += 1;
        console.log("gave up", result.failed);
      } else {
        const wait = RETRY_MINUTES[message.attempts - 1] ?? 60;
        await pool.query(
          `UPDATE notifications
                SET next_attempts_at = now() + make_interval(mins => $3::int), last_error = $2
                WHERE id = $1`,
          [message.id, reason, wait],
        );
        result.retrying += 1;
        console.log("retrying", result.retrying);
      }
    }
  }
  return result;
}
