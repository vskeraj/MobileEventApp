import bcrypt from "bcrypt";
import crypto from "node:crypto";
import request from "supertest";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../app.js";
import { prisma } from "../../lib/prisma.js";

const emailMock = vi.hoisted(() => ({
  sendPasswordResetEmail: vi.fn()
}));

vi.mock("../../lib/email.js", () => ({
  sendPasswordResetEmail: emailMock.sendPasswordResetEmail
}));

const app = createApp();
const testEmails = new Set<string>();
const genericResetMessage = "If an account exists for that email, a password reset code has been sent.";

function hashResetCode(code: string) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

function getLoggedResetCode() {
  const payload = emailMock.sendPasswordResetEmail.mock.calls[0]?.[0];
  const code = payload?.code;

  if (!code || !/^\d{6}$/.test(code)) {
    throw new Error("Expected password reset code to be emailed");
  }

  return code;
}

async function createUser(suffix: string, password = "Password123!") {
  const email = `password-reset-${suffix}@example.com`;
  testEmails.add(email);

  return prisma.user.create({
    data: {
      name: `Password Reset ${suffix}`,
      email,
      passwordHash: await bcrypt.hash(password, 4)
    }
  });
}

beforeEach(() => {
  emailMock.sendPasswordResetEmail.mockResolvedValue(undefined);
  emailMock.sendPasswordResetEmail.mockClear();
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});

afterEach(async () => {
  vi.restoreAllMocks();

  if (testEmails.size === 0) {
    return;
  }

  await prisma.user.deleteMany({
    where: {
      email: {
        in: [...testEmails]
      }
    }
  });
  testEmails.clear();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("password reset flow", () => {
  it("creates a hashed reset code and emails the code", async () => {
    const user = await createUser(`${Date.now()}-${Math.random().toString(16).slice(2)}`);

    const response = await request(app).post("/api/auth/forgot-password").send({
      email: user.email
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        message: genericResetMessage
      }
    });

    const code = getLoggedResetCode();
    const resetTokens = await prisma.passwordResetToken.findMany({
      where: { userId: user.id }
    });
    expect(resetTokens).toHaveLength(1);
    expect(resetTokens[0]?.token).toMatch(/^[a-f0-9]{64}$/);
    expect(resetTokens[0]?.token).not.toBe(code);
    expect(resetTokens[0]?.token).toBe(hashResetCode(code));
    expect(resetTokens[0]?.expiresAt.getTime()).toBeGreaterThan(Date.now());
    expect(resetTokens[0]?.expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 10 * 60 * 1000);
    expect(resetTokens[0]?.usedAt).toBeNull();
    expect(emailMock.sendPasswordResetEmail).toHaveBeenCalledWith({
      to: user.email,
      code
    });
  });

  it("does not reveal whether an email exists", async () => {
    const response = await request(app).post("/api/auth/forgot-password").send({
      email: `missing-${Date.now()}@example.com`
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        message: genericResetMessage
      }
    });
  });

  it("resets the password and marks the token as used", async () => {
    const user = await createUser(`${Date.now()}-${Math.random().toString(16).slice(2)}`);
    await request(app).post("/api/auth/forgot-password").send({
      email: user.email
    });
    const code = getLoggedResetCode();
    const resetToken = await prisma.passwordResetToken.findFirstOrThrow({
      where: { userId: user.id }
    });

    const response = await request(app).post("/api/auth/reset-password").send({
      token: code,
      password: "NewPassword123!"
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        message: "Password has been reset"
      }
    });

    const updatedUser = await prisma.user.findUniqueOrThrow({
      where: { id: user.id }
    });
    await expect(bcrypt.compare("NewPassword123!", updatedUser.passwordHash)).resolves.toBe(true);

    const usedToken = await prisma.passwordResetToken.findUniqueOrThrow({
      where: { id: resetToken.id }
    });
    expect(usedToken.usedAt).toBeTruthy();
  });

  it("rejects used reset tokens", async () => {
    const user = await createUser(`${Date.now()}-${Math.random().toString(16).slice(2)}`);
    const code = "123456";
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: hashResetCode(code),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        usedAt: new Date()
      }
    });

    const response = await request(app).post("/api/auth/reset-password").send({
      token: code,
      password: "NewPassword123!"
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired reset token"
    });
  });

  it("rejects expired reset tokens", async () => {
    const user = await createUser(`${Date.now()}-${Math.random().toString(16).slice(2)}`);
    const code = "234567";
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: hashResetCode(code),
        expiresAt: new Date(Date.now() - 1000)
      }
    });

    const response = await request(app).post("/api/auth/reset-password").send({
      token: code,
      password: "NewPassword123!"
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid or expired reset token"
    });
  });
});
