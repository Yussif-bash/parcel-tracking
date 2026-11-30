import {Router} from "express"
import { createParcel, deleteParcels, listParcels } from "./parcel-repository.ts"
import { createParcelSchema, registerParcelSchema } from "./parcel-schema.ts"
import { TripNotFondError, TripStateError } from "../trips/trip-repository.ts";
import { sendValidationError } from "../validation/send-validation-error.ts";
import { registerParcel } from "./register-parcels.ts";

export const parcelRoutes = Router();

parcelRoutes.post("/", async(req, res) => {
    const result = registerParcelSchema.safeParse(req.body);

    if(!result.success){
       sendValidationError(res, result.error, "Invalid parcel")
        return
    }

    const { tripId, ...parcelInput } = result.data

    try {
        const parcel =  tripId
         ? await registerParcel(parcelInput, tripId)
         : await createParcel(parcelInput);
        res.status(201).json(parcel);
    } catch (error) {
        if(error instanceof TripNotFondError || error instanceof TripStateError){
            res.status(400).json({
                error: "Invalid Parcel",
                details: [
                    {
                        field: "tripId",
                        message: "That vehicle is not loading any more. Choose another."
                    }
                ]
            });
            return
        }
        throw error;
    }
})

parcelRoutes.get("/", async (_req, res) => {
    res.status(200).json(await listParcels())
});

parcelRoutes.delete("/", async (_req, res) => {
    res.status(200).json(await deleteParcels())
})