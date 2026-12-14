import { pool } from "../db.ts";
import { addParcelsToTrip } from "../trips/trip-repository.ts";
import { stationName } from "../config.ts";
import { registeredMessage } from "../notifications/messages.ts";
import { enqueueNotification } from "../notifications/notification-repository.ts";
import {
  toParcel,
  INSERT_PARCEL_SQL,
  MAX_LIMIT,
  insertParcelsValues,
  isTrackingCodeClash,
  type Parcel,
  type ParcelRow,
  type ParcelFee,
} from "./parcel-repository.ts";

import type { CreateParcelInput } from "./parcel-schema.ts";

/**
 * Saves a parcel, optionally puts it on a loading trip, and queues the "registered" text for the
 * receiver, all in one transaction: either everything happens or nothing does.
 * Throws TripNotFoundError or TripStateError if the trip is missing or has already left.
 */
export async function registerParcel(
  input: CreateParcelInput,
  tripId?: string,
  registeredBy?: string,
  fee?: ParcelFee,
): Promise<Parcel> {
  for (let attempt = 1; attempt <= MAX_LIMIT; attempt++) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const inserted = await client.query<ParcelRow>(
        INSERT_PARCEL_SQL,
        insertParcelsValues(input, registeredBy, fee),
      );
      const row = inserted.rows[0]!;
      if (tripId) await addParcelsToTrip(client, tripId, [row.id]);

      await enqueueNotification(client, {
        parcelId: row.id,
        event: "REGISTERED",
        toPhone: row.receiver_phone,
        body: registeredMessage({
          station: stationName,
          senderName: row.sender_name,
          trackingCode: row.tracking_code,
        }),
      });
      await client.query("COMMIT");
      return toParcel({ ...row, trip_id: tripId ?? null });
    } catch (error) {
      await client.query("ROLLBACK");
      if (isTrackingCodeClash(error) || attempt === MAX_LIMIT) throw error;
    } finally {
      client.release();
    }
  }

  throw new Error("Could not create a unique tracking code");
}
