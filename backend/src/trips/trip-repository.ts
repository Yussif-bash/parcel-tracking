import type { PoolClient } from "pg";
import { pool } from "../db.ts";
import {
  toParcel,
  type Parcel,
  type ParcelRow,
} from "../parcels/parcel-repository.ts";
import type { CreateTripInput } from "./trip-schema.ts";
import { stationName } from "../config.ts";
import { arrivedMessage, departedMessage } from "../notifications/messages.ts";
import { enqueueNotification } from "../notifications/notification-repository.ts";
import { text } from "node:stream/consumers";

export type TripStatus = "PLANNED" | "DEPARTED" | "ARRIVED" | "CANCELLED";

export interface Trip {
  id: string;
  driverId: string;
  driverName: string;
  vehicleNumber: string;
  destination: string;
  status: TripStatus;
  departedAt: Date | null;
  arrivedAt: Date | null;
  createdAt: Date;
  parcelCount: number;
}

export interface TripDetails extends Trip {
  parcels: Parcel[];
}

interface TripRow {
  id: string;
  driver_id: string;
  driver_name: string;
  vehicle_number: string;
  destination: string;
  status: TripStatus;
  departed_at: Date | null;
  arrived_at: Date | null;
  created_at: Date;
  parcel_count: number;
}

interface Step {
  from: TripStatus;
  to: TripStatus;
  stamp: "departed_at" | "arrived_at";
  parcelFrom: "REGISTERED" | "IN_TRANSIT";
  parcelTo: "IN_TRANSIT" | "ARRIVED";
  event: "DEPARTED" | "ARRIVED";
  wrongState: string;
}

function toTrip(row: TripRow): Trip {
  return {
    id: row.id,
    driverId: row.driver_id,
    driverName: row.driver_name,
    vehicleNumber: row.vehicle_number,
    destination: row.destination,
    status: row.status,
    departedAt: row.departed_at,
    arrivedAt: row.arrived_at,
    createdAt: row.created_at,
    parcelCount: row.parcel_count,
  };
}

const TRIP_SELECT = `
SELECT t.*,
        u.name AS driver_name,
        (SELECT count(*)::int FROM parcels p WHERE p.trip_id = t.id) AS parcel_count
    FROM trips t
    JOIN users u ON u.id = t.driver_id`;

export class DriverNotFoundError extends Error {
  constructor() {
    super(
      "Driver does not exist, is inactive or does not have the DRIVER role",
    );
  }
}

export class TripNotFondError extends Error {
  constructor() {
    super("Trip not found");
  }
}

export class TripStateError extends Error {}
export class ParcelsNotAvailableError extends Error {
  constructor() {
    super(
      "Some parcels cannot be added. Only registered parcels that are not already on a trip can be added. ",
    );
  }
}

export class AlreadyLoadingError extends Error {
  constructor() {
    super("A vehicle is already loading for this driver");
  }
}

function isLoadingClash(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === "trips_one_loading_per_driver"
  );
}

export async function createTrip(input: CreateTripInput): Promise<Trip> {
  try {
    // The SELECT only produces a row for an active user whose role is DRIVER, so anyone else is refused.
    const result = await pool.query<{ id: string }>(
      `INSERT INTO trips (driver_id, vehicle_number, destination)
       SELECT id, $2, $3 FROM users WHERE id = $1 AND role = 'DRIVER' AND active
       RETURNING id`,
      [input.driverId, input.vehicleNumber, input.destination],
    );

    const row = result.rows[0];
    if (!row) throw new DriverNotFoundError();
    return (await findTrip(row.id))!;
  } catch (error) {
    if (isLoadingClash(error)) throw new AlreadyLoadingError();
    throw error;
  }
}

export async function findTrip(id: string): Promise<Trip | null> {
  const result = await pool.query<TripRow>(`${TRIP_SELECT} WHERE t.id = $1`, [
    id,
  ]);

  const row = result.rows[0];
  return row ? toTrip(row) : null;
}

export async function getTripDetails(id: string): Promise<TripDetails | null> {
  const trip = await findTrip(id);
  if (!trip) return null;

  const parcels = await pool.query<ParcelRow>(
    `SELECT * FROM parcels WHERE trip_id = $1 ORDER BY id`,
    [id],
  );

  return { ...trip, parcels: parcels.rows.map(toParcel) };
}

/** Newest first. Pass statuses to see only some trips. */
export async function listTrips(
  statuses?: TripStatus[],
  limit = 50,
): Promise<Trip[]> {
  const result = statuses
    ? await pool.query<TripRow>(
        `${TRIP_SELECT} WHERE t.status = ANY($1::text[]) ORDER BY t.id DESC LIMIT $2`,
        [statuses, limit],
      )
    : await pool.query<TripRow>(
        `
        ${TRIP_SELECT} ORDER BY t.id DESC LIMIT $1`,
        [limit],
      );

  return result.rows.map(toTrip);
}

/** The trip a driver is loading or driving right now, if any. */
export async function findCurrentTripForDriver(
  driverId: string,
): Promise<Trip | null> {
  const result = await pool.query<TripRow>(
    `${TRIP_SELECT}
        WHERE t.driver_id = $1 AND t.status IN ('PLANNED', 'DEPARTED')
        ORDER BY t.id DESC LIMIT 1`,
    [driverId],
  );

  const row = result.rows[0];
  return row ? toTrip(row) : null;
}

export async function findTripsForDriver(driverId: string): Promise<Trip[]> {
  const result = await pool.query<TripRow>(
    `${TRIP_SELECT} WHERE t.driver_id = $1 ORDER BY t.created_at DESC`,
    [driverId],
  );
  return result.rows.map(toTrip);
}

/** The vehicle a driver is loading right now, if any. */
export async function findLoadingTripForDriver(
  driverId: string,
): Promise<Trip | null> {
  const result = await pool.query<TripRow>(
    `${TRIP_SELECT} WHERE t.driver_id = $1 AND t.status = 'PLANNED' LIMIT 1`,
    [driverId],
  );
  const row = result.rows[0];
  return row ? toTrip(row) : null;
}

/** Adds parcels to a trip inside a transaction the caller has already started. */
export async function addParcelsToTrip(
  client: PoolClient,
  tripId: string,
  parcelIds: string[],
) {
  const unique = [...new Set(parcelIds)];

  // FOR UPDATE locks the trip row, so a departure cannot slip in half-way through.
  const trip = await client.query<{ status: TripStatus }>(
    "SELECT status FROM trips WHERE id = $1 FOR UPDATE",
    [tripId],
  );

  if (!trip.rows[0]) throw new TripNotFondError();
  if (trip.rows[0].status !== "PLANNED") {
    throw new TripStateError(
      "Parcels can only be added before the trip departs",
    );
  }

  const updated = await client.query(
    `UPDATE parcels SET trip_id = $1
        WHERE id = ANY($2::uuid[]) AND status = 'REGISTERED' AND trip_id IS NULL`,
    [tripId, unique],
  );

  if (updated.rowCount !== unique.length) throw new ParcelsNotAvailableError();
}

/** Adds parcels to a trip that has not left yet. All or nothing: if any parcel cannot be added, none are. */
export async function assignParcels(
  tripId: string,
  parcelIds: string[],
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await addParcelsToTrip(client, tripId, parcelIds);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

/** Takes a parcel off a trip that has not left yet. Returns false if there was nothing to remove. */
export async function unassignParcel(
  tripId: string,
  parcelId: string,
): Promise<boolean> {
  const result = await pool.query(
    `UPDATE parcels SET trip_id = null
          WHERE id = $2 AND trip_id = $1 AND status = 'REGISTERED'
            AND EXISTS (SELECT 1 FROM trips WHERE id = $1 AND status = 'PLANNED')`,
    [tripId, parcelId],
  );

  return result.rowCount === 1;
}

// Moves a trip to its next status and its parcels with it, in one transaction.
async function advanceTrip(tripId: string, step: Step): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const moved = await client.query(
      `UPDATE trips SET status = $2, ${step.stamp} = now() 
       WHERE id = $1 AND status = $3
       RETURNING destination, vehicle_number`,
      [tripId, step.to, step.from],
    );

    const trip = moved.rows[0];

    if (!trip) {
      const exists = await client.query("SELECT 1 FROM trips WHERE id = $1", [
        tripId,
      ]);
      if (exists.rowCount === 0) throw new TripNotFondError();
      throw new TripStateError(step.wrongState);
    }

    const parcels = await client.query<{
      id: string;
      tracking_code: string;
      receiver_phone: string;
    }>(
      `UPDATE parcels SET status = $2 WHERE trip_id = $1 AND status = $3
       RETURNING id, tracking_code, receiver_phone`,
      [tripId, step.parcelTo, step.parcelFrom],
    );

    for (const parcel of parcels.rows) {
      const text = {
        trackingCode: parcel.tracking_code,
        destination: trip.destination,
        vehicleNumber: trip.vehicle_number,
      };

      await enqueueNotification(client, {
        parcelId: parcel.id,
        event: step.event,
        toPhone: parcel.receiver_phone,
        body:
          step.event === "DEPARTED"
            ? departedMessage({ station: stationName, ...text })
            : arrivedMessage(text),
      });
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export function departTrip(tripId: string): Promise<void> {
  return advanceTrip(tripId, {
    from: "PLANNED",
    to: "DEPARTED",
    stamp: "departed_at",
    parcelFrom: "REGISTERED",
    parcelTo: "IN_TRANSIT",
    event: "DEPARTED",
    wrongState: "Only a trip that has not left yet can depart",
  });
}

export function arriveTrip(tripId: string): Promise<void> {
  return advanceTrip(tripId, {
    from: "DEPARTED",
    to: "ARRIVED",
    stamp: "arrived_at",
    parcelFrom: "IN_TRANSIT",
    parcelTo: "ARRIVED",
    event: "ARRIVED",
    wrongState: "Only a trip that is on the road can arrive",
  });
}

export async function getTripParcels(tripId: string): Promise<Parcel[]> {
  const result = await pool.query<ParcelRow>(
    `SELECT * FROM parcels
         WHERE trip_id = $1
         ORDER BY id`,
    [tripId],
  );

  return result.rows.map(toParcel);
}
