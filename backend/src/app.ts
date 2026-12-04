import express, { type ErrorRequestHandler }from "express"
import cookieParser from "cookie-parser";
import { createParcelRoutes } from "./parcels/parcel-routes.ts";
import { authRoutes } from "./auth/auth-routes.ts";
import { requireLogin, requireRole } from "./auth/auth-middleware.ts";
import { createTripRoutes } from "./trips/trip-routes.ts";
import { driverRoutes } from "./users/driver-routes.ts";
import { MockSmsProvider } from "./notifications/mock-sms-provider.ts";
import { SmsService } from "./notifications/sms-service.ts";

export function createApp(smsService: SmsService){
    const app = express();

    app.use(express.json());
    app.use(cookieParser())

    app.get("/health", (_req, res) => {
        res.status(200).json({status: "Ok"})
    });

    app.use("/parcels", requireLogin, createParcelRoutes(smsService));
    app.use("/trips", requireLogin, createTripRoutes(smsService));
    app.use("/drivers", requireLogin, requireRole("ADMIN", "CASHIER", "OWNER"), driverRoutes)
    app.use("/auth", authRoutes)

    app.use((_req, res) => {
        res.status(404).json({error: "Not Found"})
    });

    function isMalformedJson (error: unknown): boolean {
        return (
        typeof error === "object" &&
        error !== null &&
        "type" in error &&
        error.type === "entity.parse.failed"
    );
    }
    const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
        if(isMalformedJson(error)){
            response.status(400).json({ error: "Request body is not valid JSON" })
            return;
        }

        console.log(error);
        response.status(500).json({error: "Something went wrong"})
    }

    app.use(errorHandler);

    return app;
}

const smsProvider = new MockSmsProvider();
const smsService = new SmsService(smsProvider);

export const app = createApp(smsService)