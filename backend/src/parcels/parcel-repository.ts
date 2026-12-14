import type { CreateParcelInput } from "./parcel-schema.ts";
import { generateTrackingCode } from "./tracking-code.ts";
import { pool } from "../db.ts";

export type ParcelStatus =
  | "REGISTERED"
  | "IN_TRANSIT"
  | "ARRIVED"
  | "COLLECTED"
  | "CANCELLED";
export type PaymentStatus = "PAID" | "UNPAID";

export interface ParcelFee {
  pricePesewas: number;
  paymentStatus: PaymentStatus;
}
export interface Parcel {
  id: string;
  tripId: string | null;
  trackingCode: string;
  registeredBy: string | null;
  senderName: string;
  senderPhone: string;
  receiverName: string;
  receiverPhone: string;
  description: string;
  status: ParcelStatus;
  pricePesewas: number;
  paymentStatus: PaymentStatus;
  paidBy: string | null;
  paidAt: Date | null;
  createdAt: Date;
}

export interface ParcelRow {
  id: string;
  trip_id: string | null;
  tracking_code: string;
  registered_by: string | null;
  sender_name: string;
  sender_phone: string;
  receiver_name: string;
  receiver_phone: string;
  description: string;
  status: ParcelStatus;
  price_pesewas: number;
  payment_status: PaymentStatus;
  paid_by: string | null;
  paid_at: Date | null;
  created_at: Date;
}

export function toParcel(row: ParcelRow): Parcel {
  return {
    id: row.id,
    tripId: row.trip_id,
    trackingCode: row.tracking_code,
    senderName: row.sender_name,
    registeredBy: row.registered_by,
    senderPhone: row.sender_phone,
    receiverName: row.receiver_name,
    receiverPhone: row.receiver_phone,
    description: row.description,
    status: row.status,
    pricePesewas: row.price_pesewas,
    paymentStatus: row.payment_status,
    paidBy: row.paid_by,
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

const UNIQUE_VIOLATION = "23505";
export const MAX_LIMIT = 5;

export function isTrackingCodeClash(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === UNIQUE_VIOLATION &&
    "constraint" in err &&
    err.constraint === "parcels_tracking_code_key"
  );
}

export const INSERT_PARCEL_SQL = `INSERT INTO parcels 
(tracking_code, sender_name, sender_phone, receiver_name, receiver_phone, description,
 registered_by, price_pesewas, payment_status, paid_by, paid_at)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::text,
CASE WHEN $9::text = 'PAID' THEN $7::uuid END,
CASE WHEN $9::text = 'PAID' THEN now() END)
RETURNING *`;

export function insertParcelsValues(
  input: CreateParcelInput,
  registeredBy?: string,
  fee?: ParcelFee,
): (string | number | null)[] {
  return [
    generateTrackingCode(),
    input.senderName,
    input.senderPhone,
    input.receiverName,
    input.receiverPhone,
    input.description,
    registeredBy ?? null,
    fee?.pricePesewas ?? 0,
    fee?.paymentStatus ?? "UNPAID",
  ];
}

export async function createParcel(
  input: CreateParcelInput,
  registeredBy?: string,
  fee?: ParcelFee,
): Promise<Parcel> {
  for (let attempt = 1; attempt <= MAX_LIMIT; attempt++) {
    try {
      const result = await pool.query<ParcelRow>(
        INSERT_PARCEL_SQL,
        insertParcelsValues(input, registeredBy, fee),
      );
      return toParcel(result.rows[0]!);
    } catch (error) {
      if (!isTrackingCodeClash(error) || attempt === MAX_LIMIT) throw error;
    }
  }

  throw new Error("Could not create a unique tracking code");
}

export async function listParcels(limit = 100): Promise<Parcel[]> {
  const result = await pool.query(
    `
        SELECT * FROM parcels ORDER BY id DESC LIMIT $1`,
    [limit],
  );

  return result.rows.map(toParcel);
}
export async function deleteParcels() {
  const result = await pool.query(`DELETE FROM parcels`);
  console.log(result);
}

/** A driver's own parcels: the ones on their trips, and the ones they registered. */
export async function listParcelsForDriver(
  driverId: string,
  limit = 100,
): Promise<Parcel[]> {
  const result = await pool.query<ParcelRow>(
    `SELECT * FROM parcels
      WHERE registered_by = $1
         OR trip_id IN (SELECT id FROM trips WHERE driver_id = $1)
      ORDER BY id DESC LIMIT $2`,
    [driverId, limit],
  );
  return result.rows.map(toParcel);
}
