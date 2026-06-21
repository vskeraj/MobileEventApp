import { afterEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.fn();
const createTransport = vi.fn(() => ({ sendMail }));

vi.mock("nodemailer", () => ({
  default: {
    createTransport
  }
}));

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.doUnmock("../config/env.js");
});

describe("email delivery", () => {
  it("sends password reset email through configured SMTP", async () => {
    vi.doMock("../config/env.js", () => ({
      env: {
        SMTP_HOST: "smtp.example.com",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
        SMTP_USER: "smtp-user",
        SMTP_PASS: "smtp-pass",
        SMTP_FROM: "Events App <no-reply@example.com>"
      }
    }));
    const { sendPasswordResetEmail, getEmailDeliveryMode } = await import("./email.js");

    await sendPasswordResetEmail({
      to: "user@example.com",
      code: "123456"
    });

    expect(getEmailDeliveryMode()).toBe("smtp");
    expect(createTransport).toHaveBeenCalledWith({
      host: "smtp.example.com",
      port: 587,
      secure: false,
      auth: {
        user: "smtp-user",
        pass: "smtp-pass"
      }
    });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Events App <no-reply@example.com>",
        to: "user@example.com",
        subject: "Reset your Events App password",
        text: expect.stringContaining("This code expires in 10 minutes"),
        html: expect.stringContaining("Your password reset code is:")
      })
    );
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        text: expect.stringContaining("123456"),
        html: expect.stringContaining("123456")
      })
    );
  });

  it("logs password reset codes when SMTP is not configured", async () => {
    vi.doMock("../config/env.js", () => ({
      env: {
        SMTP_HOST: "",
        SMTP_PORT: 587,
        SMTP_SECURE: false,
        SMTP_FROM: "Events App <no-reply@example.com>"
      }
    }));
    const consoleInfo = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const { sendPasswordResetEmail, getEmailDeliveryMode, logEmailDeliveryMode } = await import(
      "./email.js"
    );

    logEmailDeliveryMode();
    await sendPasswordResetEmail({
      to: "user@example.com",
      code: "123456"
    });

    expect(getEmailDeliveryMode()).toBe("console");
    expect(createTransport).not.toHaveBeenCalled();
    expect(consoleInfo).toHaveBeenCalledWith(
      "[email] SMTP not configured; password reset codes will be logged locally"
    );
    expect(consoleInfo).toHaveBeenCalledWith(
      "[email] Password reset code for user@example.com: 123456"
    );

    consoleInfo.mockRestore();
  });
});
