import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../lib/http.js";

export type AuthUser = {
  id: string;
  email?: string;
};

export type AuthenticatedRequest = Request & {
  user: AuthUser;
};

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    if (typeof payload === "string" || typeof payload.sub !== "string") {
      next(new AppError(401, "Invalid authentication token"));
      return;
    }

    (req as AuthenticatedRequest).user = {
      id: payload.sub,
      email: typeof payload.email === "string" ? payload.email : undefined
    };

    next();
  } catch {
    next(new AppError(401, "Invalid authentication token"));
  }
}
