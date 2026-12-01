import { pool } from "../db.ts";
import { addParcelsToTrip } from "../trips/trip-repository.ts";
import {
     toParcel, 
     INSERT_PARCEL_SQL,
     MAX_LIMIT,
     insertParcelsValues,
     isTrackingCodeClash,
     type Parcel,
     type ParcelRow
    } from "./parcel-repository.ts";

import type { CreateParcelInput } from "./parcel-schema.ts";

export async function registerParcel(input: CreateParcelInput, tripId: string,  registeredBy?: string,): Promise<Parcel> {
    for (let attempt = 1; attempt <= MAX_LIMIT; attempt++){
        const client = await pool.connect();

        try {
            await client.query("BEGIN");
            const inserted = await client.query<ParcelRow>(INSERT_PARCEL_SQL, insertParcelsValues(input, registeredBy));
            const row = inserted.rows[0]!;
            await addParcelsToTrip(client, tripId, [row.id]);
            await client.query("COMMIT");
            return toParcel({...row, trip_id: tripId});
        } catch (error) {
            await client.query("ROLLBACK");
            if(isTrackingCodeClash(error) || attempt === MAX_LIMIT) throw error
        }finally{
            client.release();
        }
    }

    throw new Error("Could not create a unique tracking code")
}