import type { Request, Response } from "express";
import { sendSuccess } from "../../lib/http.js";
import { validateBody } from "../../lib/validate.js";
import type { AuthenticatedRequest } from "../../middleware/authMiddleware.js";
import * as notificationsService from "./notifications.service.js";
import {
  registerNotificationTokenSchema,
  sendEventReminderSchema
} from "./notifications.validation.js";

export async function registerToken(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { expoPushToken } = validateBody(registerNotificationTokenSchema, req);
  const data = await notificationsService.registerToken(authReq.user.id, expoPushToken);
  sendSuccess(res, data, 201);
}

export async function sendEventReminder(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { eventId } = validateBody(sendEventReminderSchema, req);
  const data = await notificationsService.sendEventReminder(authReq.user.id, eventId);
  sendSuccess(res, data);
}
