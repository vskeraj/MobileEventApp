import { Router } from "express";
import { asyncHandler } from "../../lib/http.js";
import { requireAuth } from "../../middleware/authMiddleware.js";
import * as notificationsController from "./notifications.controller.js";

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);
notificationsRouter.post("/register-token", asyncHandler(notificationsController.registerToken));
notificationsRouter.post("/send-event-reminder", asyncHandler(notificationsController.sendEventReminder));
