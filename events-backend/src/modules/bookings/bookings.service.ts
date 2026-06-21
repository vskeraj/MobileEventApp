import { AppError } from "../../lib/http.js";
import { prisma } from "../../lib/prisma.js";
import { serializeBooking } from "../../lib/serializers.js";
import { assertHost } from "../events/events.service.js";

export async function listBookings(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: {
      userId,
      status: {
        not: "declined"
      }
    },
    include: {
      event: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return bookings.map(serializeBooking);
}

export async function listParticipants(eventId: string, hostId: string) {
  await assertHost(eventId, hostId);

  const bookings = await prisma.booking.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      }
    },
    orderBy: {
      createdAt: "asc"
    }
  });

  return bookings.map(serializeBooking);
}

export async function updateParticipantStatus(
  eventId: string,
  bookingId: string,
  hostId: string,
  status: "approved" | "rejected"
) {
  await assertHost(eventId, hostId);

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId }
  });

  if (!booking || booking.eventId !== eventId) {
    throw new AppError(404, "Booking not found");
  }

  const updatedBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      }
    }
  });

  return serializeBooking(updatedBooking);
}

export async function cancelBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId }
  });

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.userId !== userId) {
    throw new AppError(403, "Only the booking owner can cancel participation");
  }

  const updatedBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: {
      status: "declined"
    },
    include: {
      event: true
    }
  });

  return serializeBooking(updatedBooking);
}
