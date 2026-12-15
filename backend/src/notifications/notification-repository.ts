import type { PoolClient } from "pg";

export type NotificationEvent =
  | "REGISTERED"
  | "DEPARTED"
  | "APPROACHING"
  | "READY_FOR_COLLECTION";

/**
 * Adds a message to the outbox. Takes a connection that is already inside a transaction, so the
 * message is saved if and only if the change that caused it is. The unique rule on parcel and event
 * means a message that was queued before is quietly ignored.
 */

export async function enqueueNotification(
  client: PoolClient,
  notification: {
    parcelId: string;
    event: NotificationEvent;
    toPhone: string;
    body: string;
  },
): Promise<void> {
  await client.query(
    `
        INSERT INTO notifications (parcel_id, event, to_phone, body)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (parcel_id, event) DO NOTHING
    `,
    [
      notification.parcelId,
      notification.event,
      notification.toPhone,
      notification.body,
    ],
  );
}
