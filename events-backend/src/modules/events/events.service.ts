import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/http.js";
import { prisma } from "../../lib/prisma.js";
import { serializeEvent } from "../../lib/serializers.js";
import type { createEventSchema, updateEventSchema } from "./events.validation.js";
import type { z } from "zod";

type CreateEventInput = z.infer<typeof createEventSchema>;
type UpdateEventInput = z.infer<typeof updateEventSchema>;

function parseEventDate(date: string) {
  const parsed = new Date(`${date}T00:00:00.000Z`);

  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, "Date must be valid");
  }

  return parsed;
}

async function createUniqueInviteCode() {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = crypto.randomBytes(6).toString("base64url");
    const existing = await prisma.event.findUnique({
      where: { inviteCode: code }
    });

    if (!existing) {
      return code;
    }
  }

  throw new AppError(500, "Could not generate invite code");
}

export async function listHostedEvents(hostId: string) {
  const events = await prisma.event.findMany({
    where: { hostId },
    orderBy: [{ date: "asc" }, { time: "asc" }]
  });

  return events.map(serializeEvent);
}

export async function createEvent(hostId: string, input: CreateEventInput) {
  const event = await prisma.event.create({
    data: {
      title: input.title,
      description: input.description,
      date: parseEventDate(input.date),
      time: input.time,
      location: input.location,
      hostId,
      inviteCode: await createUniqueInviteCode()
    }
  });

  return serializeEvent(event);
}

export async function getEventForUser(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      host: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      },
      bookings: {
        where: {
          userId,
          status: {
            in: ["pending", "approved"]
          }
        }
      }
    }
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.hostId !== userId && event.bookings.length === 0) {
    throw new AppError(403, "You do not have access to this event");
  }

  return serializeEvent(event);
}

export async function updateEvent(eventId: string, hostId: string, input: UpdateEventInput) {
  await assertHost(eventId, hostId);

  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      title: input.title,
      description: input.description,
      date: input.date ? parseEventDate(input.date) : undefined,
      time: input.time,
      location: input.location
    }
  });

  return serializeEvent(event);
}

export async function deleteEvent(eventId: string, hostId: string) {
  await assertHost(eventId, hostId);
  await prisma.event.delete({
    where: { id: eventId }
  });

  return {
    message: "Event deleted"
  };
}

export async function createInvite(eventId: string, hostId: string) {
  const event = await assertHost(eventId, hostId);

  return {
    inviteCode: event.inviteCode,
    inviteLink: `${env.APP_BASE_URL.replace(/\/$/, "")}/invite/${event.inviteCode}`
  };
}

export async function assertHost(eventId: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId }
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.hostId !== userId) {
    throw new AppError(403, "Only the event host can perform this action");
  }

  return event;
}

export function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
