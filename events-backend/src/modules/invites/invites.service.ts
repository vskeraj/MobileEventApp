import { AppError } from "../../lib/http.js";
import { prisma } from "../../lib/prisma.js";
import { serializeBooking, serializeEvent, serializeUser } from "../../lib/serializers.js";

async function findEventByInviteCode(code: string) {
  const event = await prisma.event.findUnique({
    where: { inviteCode: code },
    include: {
      host: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      }
    }
  });

  if (!event) {
    throw new AppError(404, "Invite not found");
  }

  return event;
}

export async function getInvite(code: string) {
  const event = await findEventByInviteCode(code);

  return {
    event: serializeEvent(event),
    host: serializeUser(event.host)
  };
}

export async function acceptInvite(code: string, userId: string) {
  const event = await findEventByInviteCode(code);

  if (event.hostId === userId) {
    throw new AppError(400, "Hosts cannot book their own events");
  }

  const booking = await prisma.booking.upsert({
    where: {
      eventId_userId: {
        eventId: event.id,
        userId
      }
    },
    update: {
      status: "pending"
    },
    create: {
      eventId: event.id,
      userId,
      status: "pending"
    },
    include: {
      event: true
    }
  });

  return serializeBooking(booking);
}

export async function declineInvite(code: string, userId: string) {
  const event = await findEventByInviteCode(code);

  if (event.hostId === userId) {
    throw new AppError(400, "Hosts cannot decline their own events");
  }

  const booking = await prisma.booking.upsert({
    where: {
      eventId_userId: {
        eventId: event.id,
        userId
      }
    },
    update: {
      status: "declined"
    },
    create: {
      eventId: event.id,
      userId,
      status: "declined"
    },
    include: {
      event: true
    }
  });

  return serializeBooking(booking);
}
