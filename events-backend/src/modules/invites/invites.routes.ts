import { Router } from "express";
import { asyncHandler } from "../../lib/http.js";
import { requireAuth } from "../../middleware/authMiddleware.js";
import * as invitesController from "./invites.controller.js";

export const invitesRouter = Router();

invitesRouter.get("/:code", asyncHandler(invitesController.getInvite));
invitesRouter.post("/:code/accept", requireAuth, asyncHandler(invitesController.acceptInvite));
invitesRouter.post("/:code/decline", requireAuth, asyncHandler(invitesController.declineInvite));
