import { Router } from "express";
import { asyncHandler } from "../../lib/http.js";
import { requireAuth } from "../../middleware/authMiddleware.js";
import * as bookingsController from "./bookings.controller.js";

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);
bookingsRouter.get("/", asyncHandler(bookingsController.listBookings));
bookingsRouter.patch("/:bookingId/cancel", asyncHandler(bookingsController.cancelBooking));
