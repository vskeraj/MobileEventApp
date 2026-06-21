import type { Request, Response } from "express";
import { sendSuccess } from "../../lib/http.js";
import { validateParams } from "../../lib/validate.js";
import type { AuthenticatedRequest } from "../../middleware/authMiddleware.js";
import { inviteCodeParamSchema } from "./invites.validation.js";
import * as invitesService from "./invites.service.js";

export async function getInvite(req: Request, res: Response) {
  const { code } = validateParams(inviteCodeParamSchema, req);
  const data = await invitesService.getInvite(code);
  sendSuccess(res, data);
}

export async function acceptInvite(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { code } = validateParams(inviteCodeParamSchema, req);
  const data = await invitesService.acceptInvite(code, authReq.user.id);
  sendSuccess(res, data, 201);
}

export async function declineInvite(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const { code } = validateParams(inviteCodeParamSchema, req);
  const data = await invitesService.declineInvite(code, authReq.user.id);
  sendSuccess(res, data);
}
