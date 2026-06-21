import type { Booking, BookingStatus, Event, User } from "@prisma/client";

type PublicUser = Pick<User, "id" | "name" | "email" | "createdAt">;

export function serializeUser(user: PublicUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString()
  };
}

export function serializeEvent(
  event: Event & {
    host?: PublicUser;
  }
) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    date: event.date.toISOString().slice(0, 10),
    time: event.time,
    location: event.location,
    hostId: event.hostId,
    inviteCode: event.inviteCode,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
    host: event.host ? serializeUser(event.host) : undefined
  };
}

export function serializeBooking(
  booking: Booking & {
    event?: Event;
    user?: PublicUser;
  }
) {
  return {
    id: booking.id,
    eventId: booking.eventId,
    userId: booking.userId,
    status: booking.status as BookingStatus,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
    event: booking.event ? serializeEvent(booking.event) : undefined,
    user: booking.user ? serializeUser(booking.user) : undefined
  };
}
