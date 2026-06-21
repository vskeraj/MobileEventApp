import { sendSuccess } from "../../lib/http.js";
import { validateBody } from "../../lib/validate.js";
import type { AuthenticatedRequest } from "../../middleware/authMiddleware.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema
} from "./auth.validation.js";
import * as authService from "./auth.service.js";
import type { Request, Response } from "express";

export async function register(req: Request, res: Response) {
  const data = await authService.register(validateBody(registerSchema, req));
  sendSuccess(res, data, 201);
}

export async function login(req: Request, res: Response) {
  const data = await authService.login(validateBody(loginSchema, req));
  sendSuccess(res, data);
}

export async function forgotPassword(req: Request, res: Response) {
  const data = await authService.forgotPassword(validateBody(forgotPasswordSchema, req));
  sendSuccess(res, data);
}

export async function resetPassword(req: Request, res: Response) {
  const data = await authService.resetPassword(validateBody(resetPasswordSchema, req));
  sendSuccess(res, data);
}

export async function me(req: Request, res: Response) {
  const authReq = req as AuthenticatedRequest;
  const data = await authService.getMe(authReq.user.id);
  sendSuccess(res, data);
}
