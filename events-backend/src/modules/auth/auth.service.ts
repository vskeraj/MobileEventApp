import bcrypt from "bcrypt";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import type { StringValue } from "ms";
import { env } from "../../config/env.js";
import { sendPasswordResetEmail } from "../../lib/email.js";
import { AppError } from "../../lib/http.js";
import { prisma } from "../../lib/prisma.js";
import { serializeUser } from "../../lib/serializers.js";
import { getUserProfile } from "../users/users.service.js";
import type {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema
} from "./auth.validation.js";
import type { z } from "zod";

type RegisterInput = z.infer<typeof registerSchema>;
type LoginInput = z.infer<typeof loginSchema>;
type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

const PASSWORD_RESET_CODE_TTL_MS = 10 * 60 * 1000;

function createPasswordResetCode() {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

function hashPasswordResetCode(code: string) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

function createAuthToken(user: { id: string; email: string }) {
  return jwt.sign(
    {
      email: user.email
    },
    env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: env.JWT_EXPIRES_IN as StringValue
    }
  );
}

function authResponse(user: { id: string; name: string; email: string; createdAt: Date }) {
  return {
    user: serializeUser(user),
    token: createAuthToken(user)
  };
}

export async function register(input: RegisterInput) {
  const email = input.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash
    }
  });

  return authResponse(user);
}

export async function login(input: LoginInput) {
  const email = input.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new AppError(401, "Invalid email or password");
  }

  return authResponse(user);
}

export async function getMe(userId: string) {
  return getUserProfile(userId);
}

export async function forgotPassword(input: ForgotPasswordInput) {
  const email = input.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (user) {
    const code = createPasswordResetCode();
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_CODE_TTL_MS);

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: hashPasswordResetCode(code),
        expiresAt
      }
    });

    await sendPasswordResetEmail({
      to: user.email,
      code
    });
  }

  return {
    message: "If an account exists for that email, a password reset code has been sent."
  };
}

export async function resetPassword(input: ResetPasswordInput) {
  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token: hashPasswordResetCode(input.token) },
    include: { user: true }
  });

  if (!resetToken || resetToken.usedAt || resetToken.expiresAt <= new Date()) {
    throw new AppError(400, "Invalid or expired reset token");
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash }
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() }
    })
  ]);

  return {
    message: "Password has been reset"
  };
}
