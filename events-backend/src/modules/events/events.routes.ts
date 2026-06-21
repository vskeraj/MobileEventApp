import { Router } from "express";
import { asyncHandler } from "../../lib/http.js";
import { requireAuth } from "../../middleware/authMiddleware.js";
import * as bookingsController from "../bookings/bookings.controller.js";
import * as eventsController from "./events.controller.js";

export const eventsRouter = Router();

eventsRouter.use(requireAuth);
eventsRouter.get("/", asyncHandler(eventsController.listHosted));
eventsRouter.get("/hosted", asyncHandler(eventsController.listHosted));
eventsRouter.post("/", asyncHandler(eventsController.create));
eventsRouter.post("/:id/invite", asyncHandler(eventsController.createInvite));
eventsRouter.get("/:id/participants", asyncHandler(bookingsController.listParticipants));
eventsRouter.patch(
  "/:id/participants/:bookingId/approve",
  asyncHandler(bookingsController.approveParticipant)
);
eventsRouter.patch(
  "/:id/participants/:bookingId/reject",
  asyncHandler(bookingsController.rejectParticipant)
);
eventsRouter.get("/:id", asyncHandler(eventsController.getById));
eventsRouter.patch("/:id", asyncHandler(eventsController.update));
eventsRouter.delete("/:id", asyncHandler(eventsController.remove));
