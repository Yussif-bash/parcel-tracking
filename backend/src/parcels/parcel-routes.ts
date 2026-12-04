import { Router } from "express";
import {
  TripNotFondError,
  TripStateError,
  findLoadingTripForDriver,
} from "../trips/trip-repository.ts";
import { sendValidationError } from "../validation/send-validation-error.ts";
import { createParcel, listParcels, listParcelsForDriver } from "./parcel-repository.ts";
import { registerParcelSchema } from "./parcel-schema.ts";
import { registerParcel } from "./register-parcels.ts";
import type { SmsService } from "../notifications/sms-service.ts";

export function createParcelRoutes( smsService: SmsService) {
// Mounted behind requireLogin in app.ts, so request.user is always set here.
  const parcelRoutes = Router();

  parcelRoutes.get("/", async (request, response) => {
    const user = request.user!;
    response.json(user.role === "DRIVER" ? await listParcelsForDriver(user.id) : await listParcels());
  });

  parcelRoutes.post("/", async (request, response) => {
    const user = request.user!;
    const result = registerParcelSchema.safeParse(request.body);

    if (!result.success) {
      sendValidationError(response, result.error, "Invalid parcel");
      return;
    }

    const { tripId: requestedTripId, ...parcelInput } = result.data;
    let tripId = requestedTripId;

    // A driver's parcels always go on their own loading vehicle, whichever one the request names.
    if (user.role === "DRIVER") {
      const own = await findLoadingTripForDriver(user.id);
      if (!own) {
        response.status(400).json({
          error: "Invalid parcel",
          details: [{ field: "tripId", message: "Start loading before registering parcels" }],
        });
        return;
      }
      tripId = own.id;
    }

    try {
      const parcel = tripId
        ? await registerParcel(parcelInput, tripId, user.id)
        : await createParcel(parcelInput, user.id);

      const notifications = [
        smsService.parcelRegistered(parcel.senderPhone, parcel.trackingCode),
        smsService.parcelRegistered(parcel.receiverPhone, parcel.trackingCode)
      ];
      
      const results = await Promise.allSettled(notifications);

      for(const result of results){
        if(result.status === "rejected"){
          console.error("Failed to send parcel registration SMS:", result.reason);
          
        }
      }
      response.status(201).json(parcel);
    } catch (error) {
      if (error instanceof TripNotFondError || error instanceof TripStateError) {
        response.status(400).json({
          error: "Invalid parcel",
          details: [
            { field: "tripId", message: "That vehicle is not loading any more. Choose another." },
          ],
        });
        return;
      }
      throw error;
    }
  });

  return parcelRoutes;
}