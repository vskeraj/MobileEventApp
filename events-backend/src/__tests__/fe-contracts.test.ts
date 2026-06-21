import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { createApp } from "../app.js";
import { resetPasswordSchema } from "../modules/auth/auth.validation.js";

const app = createApp();
const testEmails = new Set<string>();

async function createUser(role: string, suffix: string) {
  const email = `${role}-${suffix}@example.com`;
  testEmails.add(email);

  return prisma.user.create({
    data: {
      name: `${role} ${suffix}`,
      email,
      passwordHash: await bcrypt.hash("Password123!", 4)
    }
  });
}

function authToken(user: { id: string; email: string }) {
  return jwt.sign({ email: user.email }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: "1h"
  });
}

async function createFixture() {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const host = await createUser("host", suffix);
  const attendee = await createUser("attendee", suffix);
  const otherUser = await createUser("other", suffix);
  const event = await prisma.event.create({
    data: {
      title: "FE Contract Event",
      description: "Event for frontend contract tests",
      date: new Date("2026-09-10T00:00:00.000Z"),
      time: "19:00",
      location: "Contract Hall",
      hostId: host.id,
      inviteCode: `FE-${suffix.slice(-10)}`
    }
  });
  const booking = await prisma.booking.create({
    data: {
      eventId: event.id,
      userId: attendee.id,
      status: "pending"
    }
  });

  return {
    host,
    attendee,
    otherUser,
    event,
    booking,
    hostToken: authToken(host),
    attendeeToken: authToken(attendee),
    otherToken: authToken(otherUser)
  };
}

afterEach(async () => {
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

describe("FE integration contracts", () => {
  it("returns attendee identity in the host participants list", async () => {
    const fixture = await createFixture();

    const response = await request(app)
      .get(`/api/events/${fixture.event.id}/participants`)
      .set("Authorization", `Bearer ${fixture.hostToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual([
      expect.objectContaining({
        id: fixture.booking.id,
        userId: fixture.attendee.id,
        status: "pending",
        user: expect.objectContaining({
          id: fixture.attendee.id,
          name: fixture.attendee.name,
          email: fixture.attendee.email
        })
      })
    ]);
  });

  it("lets the booking owner cancel participation as declined", async () => {
    const fixture = await createFixture();

    const response = await request(app)
      .patch(`/api/bookings/${fixture.booking.id}/cancel`)
      .set("Authorization", `Bearer ${fixture.attendeeToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: expect.objectContaining({
        id: fixture.booking.id,
        userId: fixture.attendee.id,
        status: "declined"
      })
    });
  });

  it("prevents users from canceling another attendee's booking", async () => {
    const fixture = await createFixture();

    const response = await request(app)
      .patch(`/api/bookings/${fixture.booking.id}/cancel`)
      .set("Authorization", `Bearer ${fixture.otherToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      success: false,
      message: "Only the booking owner can cancel participation"
    });
  });

  it("returns host identity on participant event details", async () => {
    const fixture = await createFixture();

    const response = await request(app)
      .get(`/api/events/${fixture.event.id}`)
      .set("Authorization", `Bearer ${fixture.attendeeToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(
      expect.objectContaining({
        id: fixture.event.id,
        hostId: fixture.host.id,
        host: expect.objectContaining({
          id: fixture.host.id,
          name: fixture.host.name,
          email: fixture.host.email
        })
      })
    );
  });

  it("accepts reset password requests with token and password fields", () => {
    const result = resetPasswordSchema.safeParse({
      token: "123456",
      password: "new-password"
    });

    expect(result.success).toBe(true);
  });
});
