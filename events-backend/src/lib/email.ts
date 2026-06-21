import nodemailer from "nodemailer";
import { env } from "../config/env.js";

type ResetEmailInput = {
  to: string;
  code: string;
};

export function getEmailDeliveryMode() {
  return env.SMTP_HOST ? "smtp" : "console";
}

export function logEmailDeliveryMode() {
  if (getEmailDeliveryMode() === "smtp") {
    console.info(
      `[email] SMTP enabled for password reset emails via ${env.SMTP_HOST}:${env.SMTP_PORT ?? 587}`
    );
    return;
  }

  console.info("[email] SMTP not configured; password reset codes will be logged locally");
}

export async function sendPasswordResetEmail({ to, code }: ResetEmailInput) {
  if (!env.SMTP_HOST) {
    console.info(`[email] Password reset code for ${to}: ${code}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_SECURE,
    auth: env.SMTP_USER && env.SMTP_PASS
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS
        }
      : undefined
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: "Reset your Events App password",
    text: [
      "We received a request to reset your Events App password.",
      "",
      "Use this 6-digit code to choose a new password:",
      code,
      "",
      "This code expires in 10 minutes. If you did not request a password reset, you can ignore this email."
    ].join("\n"),
    html: [
      "<p>We received a request to reset your Events App password.</p>",
      `<p>Your password reset code is:</p><p><strong style="font-size: 24px; letter-spacing: 4px;">${code}</strong></p>`,
      "<p>This code expires in 10 minutes. If you did not request a password reset, you can ignore this email.</p>"
    ].join("")
  });

  console.info(`[email] Password reset email sent to ${to}`);
}
