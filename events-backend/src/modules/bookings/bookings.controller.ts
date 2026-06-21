import type { Request, Response } from "express";
import { sendSuccess } from "../../lib/http.js";
import { validateParams } from "../../lib/validate.js";
import type { AuthenticatedRequest } from "../../middleware/authMiddleware.js";
import {
  bookingParamsSchema,
  eventParticipantParamsSchema,
  participantParamsSchema
} from "./bookings.validation.js";
import * as bookingsService from "./bookings.service.js";

export async function listBookings(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const data = await bookingsService.listBookings(authReq.user.id);
  sendSuccess(res, data);
}

export async function listParticipants(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id } = validateParams(eventParticipantParamsSchema, req);
  const data = await bookingsService.listParticipants(id, authReq.user.id);
  sendSuccess(res, data);
}

export async function approveParticipant(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id, bookingId } = validateParams(participantParamsSchema, req);
  const data = await bookingsService.updateParticipantStatus(
    id,
    bookingId,
    authReq.user.id,
    "approved"
  );
  sendSuccess(res, data);
}

export async function rejectParticipant(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id, bookingId } = validateParams(participantParamsSchema, req);
  const data = await bookingsService.updateParticipantStatus(
    id,
    bookingId,
    authReq.user.id,
    "rejected"
  );
  sendSuccess(res, data);
}

export async function cancelBooking(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { bookingId } = validateParams(bookingParamsSchema, req);
  const data = await bookingsService.cancelBooking(bookingId, authReq.user.id);
  sendSuccess(res, data);
}
