import type { Request, Response } from "express";
import { sendSuccess } from "../../lib/http.js";
import { validateBody, validateParams } from "../../lib/validate.js";
import type { AuthenticatedRequest } from "../../middleware/authMiddleware.js";
import {
  createEventSchema,
  eventIdParamSchema,
  updateEventSchema
} from "./events.validation.js";
import * as eventsService from "./events.service.js";

export async function listHosted(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const data = await eventsService.listHostedEvents(authReq.user.id);
  sendSuccess(res, data);
}

export async function create(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const data = await eventsService.createEvent(
    authReq.user.id,
    validateBody(createEventSchema, req)
  );
  sendSuccess(res, data, 201);
}

export async function getById(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id } = validateParams(eventIdParamSchema, req);
  const data = await eventsService.getEventForUser(id, authReq.user.id);
  sendSuccess(res, data);
}

export async function update(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id } = validateParams(eventIdParamSchema, req);
  const data = await eventsService.updateEvent(
    id,
    authReq.user.id,
    validateBody(updateEventSchema, req)
  );
  sendSuccess(res, data);
}

export async function remove(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id } = validateParams(eventIdParamSchema, req);
  const data = await eventsService.deleteEvent(id, authReq.user.id);
  sendSuccess(res, data);
}

export async function createInvite(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { id } = validateParams(eventIdParamSchema, req);
  const data = await eventsService.createInvite(id, authReq.user.id);
  sendSuccess(res, data);
}
