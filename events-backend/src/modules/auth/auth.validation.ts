import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Email must be valid"),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const loginSchema = z.object({
  email: z.string().trim().email("Email must be valid"),
  password: z.string().min(1, "Password is required")
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Email must be valid")
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().regex(/^\d{6}$/, "Reset code must be 6 digits"),
  password: z.string().min(8, "Password must be at least 8 characters")
});
