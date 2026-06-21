import { Expo } from "expo-server-sdk";
import type { Event } from "@prisma/client";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/http.js";
import { prisma } from "../../lib/prisma.js";
import { assertHost } from "../events/events.service.js";

const expo = new Expo(
  env.EXPO_ACCESS_TOKEN
    ? {
        accessToken: env.EXPO_ACCESS_TOKEN
      }
    : undefined
);

function getEventStartTime(event: Pick<Event, "date" | "time">) {
  const datePart = event.date.toISOString().slice(0, 10);
  const timePart = event.time.trim();

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timePart)) {
    throw new AppError(400, "Event time must use HH:mm format");
  }

  const scheduledFor = new Date(`${datePart}T${timePart}:00`);

  if (Number.isNaN(scheduledFor.getTime())) {
    throw new AppError(400, "Event start time is invalid");
  }

  return scheduledFor;
}

function serializeReminder(reminder: {
  id: string;
  eventId: string;
  scheduledFor: Date;
  status: string;
  sentAt: Date | null;
  failedAt: Date | null;
  failureReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: reminder.id,
    eventId: reminder.eventId,
    scheduledFor: reminder.scheduledFor.toISOString(),
    status: reminder.status,
    sentAt: reminder.sentAt?.toISOString() ?? null,
    failedAt: reminder.failedAt?.toISOString() ?? null,
    failureReason: reminder.failureReason,
    createdAt: reminder.createdAt.toISOString(),
    updatedAt: reminder.updatedAt.toISOString()
  };
}

export async function registerToken(userId: string, expoPushToken: string) {
  if (!Expo.isExpoPushToken(expoPushToken)) {
    throw new AppError(400, "Invalid Expo push token");
  }

  const token = await prisma.notificationToken.upsert({
    where: { expoPushToken },
    update: { userId },
    create: {
      userId,
      expoPushToken
    }
  });

  return {
    id: token.id,
    expoPushToken: token.expoPushToken,
    createdAt: token.createdAt.toISOString()
  };
}

async function sendReminderPushes(event: Event) {
  const bookings = await prisma.booking.findMany({
    where: {
      eventId: event.id,
      status: "approved"
    },
    include: {
      user: {
        include: {
          notificationTokens: true
        }
      }
    }
  });

  const messages = bookings
    .flatMap((booking) => booking.user.notificationTokens)
    .filter((token) => Expo.isExpoPushToken(token.expoPushToken))
    .map((token) => ({
      to: token.expoPushToken,
      sound: "default" as const,
      title: `Reminder: ${event.title}`,
      body: `${event.title} is scheduled for ${event.date.toISOString().slice(0, 10)} at ${event.time}.`,
      data: {
        eventId: event.id
      }
    }));

  const tickets = [];

  for (const chunk of expo.chunkPushNotifications(messages)) {
    const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
    tickets.push(...ticketChunk);
  }

  return {
    sent: messages.length,
    tickets
  };
}

async function sendScheduledReminder(reminderId: string) {
  const reminder = await prisma.eventReminder.findUnique({
    where: { id: reminderId },
    include: {
      event: true
    }
  });

  if (!reminder || reminder.status !== "pending") {
    return null;
  }

  console.info(
    `[notifications] Sending scheduled reminder ${reminder.id} for event ${reminder.eventId}`
  );

  try {
    const delivery = await sendReminderPushes(reminder.event);
    const ticketErrors = delivery.tickets.filter(
      (ticket): ticket is typeof ticket & { status: "error"; message?: string } =>
        "status" in ticket && ticket.status === "error"
    );

    if (ticketErrors.length > 0) {
      const failureReason =
        ticketErrors[0]?.message ?? `Expo returned ${ticketErrors.length} error ticket(s)`;
      const updatedReminder = await prisma.eventReminder.update({
        where: { id: reminder.id },
        data: {
          status: "failed",
          failedAt: new Date(),
          failureReason
        }
      });

      console.error(
        `[notifications] Failed to send reminder ${reminder.id} for event ${reminder.eventId}: ${failureReason}`
      );

      return {
        reminder: updatedReminder,
        delivery
      };
    }

    const updatedReminder = await prisma.eventReminder.update({
      where: { id: reminder.id },
      data: {
        status: "sent",
        sentAt: new Date(),
        failedAt: null,
        failureReason: null
      }
    });

    console.info(
      `[notifications] Sent reminder ${reminder.id} for event ${reminder.eventId} to ${delivery.sent} token(s)`
    );

    return {
      reminder: updatedReminder,
      delivery
    };
  } catch (error) {
    const failureReason = error instanceof Error ? error.message : "Unknown notification error";
    const updatedReminder = await prisma.eventReminder.update({
      where: { id: reminder.id },
      data: {
        status: "failed",
        failedAt: new Date(),
        failureReason
      }
    });

    console.error(
      `[notifications] Failed to send reminder ${reminder.id} for event ${reminder.eventId}: ${failureReason}`
    );

    return {
      reminder: updatedReminder,
      delivery: {
        sent: 0,
        tickets: []
      }
    };
  }
}

export async function sendEventReminder(hostId: string, eventId: string, now = new Date()) {
  const event = await assertHost(eventId, hostId);
  const scheduledFor = getEventStartTime(event);

  const existingReminder = await prisma.eventReminder.findUnique({
    where: { eventId }
  });

  const reminder =
    existingReminder && existingReminder.status === "pending"
      ? await prisma.eventReminder.update({
          where: { id: existingReminder.id },
          data: { scheduledFor }
        })
      : existingReminder ??
        (await prisma.eventReminder.create({
          data: {
            eventId,
            scheduledFor
          }
        }));

  if (existingReminder?.status === "pending") {
    console.info(
      `[notifications] Updated pending reminder ${reminder.id} for event ${eventId} to ${reminder.scheduledFor.toISOString()}`
    );
  }
  if (!existingReminder) {
    console.info(
      `[notifications] Created reminder ${reminder.id} for event ${eventId} at ${reminder.scheduledFor.toISOString()}`
    );
  }

  if (existingReminder && existingReminder.status !== "pending") {
    console.info(
      `[notifications] Reminder ${reminder.id} for event ${eventId} already has status ${reminder.status}`
    );

    return {
      reminder: serializeReminder(reminder),
      scheduled: false,
      sentNow: false,
      delivery: null
    };
  }

  if (reminder.scheduledFor.getTime() > now.getTime()) {
    console.info(
      `[notifications] Scheduled reminder ${reminder.id} for event ${eventId} at ${reminder.scheduledFor.toISOString()}`
    );

    return {
      reminder: serializeReminder(reminder),
      scheduled: true,
      sentNow: false,
      delivery: null
    };
  }

  console.info(
    `[notifications] Reminder ${reminder.id} for event ${eventId} is due now; sending immediately`
  );

  const result = await sendScheduledReminder(reminder.id);

  return {
    reminder: result?.reminder ? serializeReminder(result.reminder) : serializeReminder(reminder),
    scheduled: false,
    sentNow: true,
    delivery: result?.delivery ?? null
  };
}

export async function processDueEventReminders(now = new Date()) {
  const dueReminders = await prisma.eventReminder.findMany({
    where: {
      status: "pending",
      scheduledFor: {
        lte: now
      }
    },
    orderBy: {
      scheduledFor: "asc"
    }
  });

  if (dueReminders.length === 0) {
    return {
      processed: 0,
      sent: 0,
      failed: 0
    };
  }

  console.info(`[notifications] Processing ${dueReminders.length} due reminder(s)`);

  let sent = 0;
  let failed = 0;

  for (const reminder of dueReminders) {
    const result = await sendScheduledReminder(reminder.id);

    if (result?.reminder.status === "sent") {
      sent += 1;
    }

    if (result?.reminder.status === "failed") {
      failed += 1;
    }
  }

  return {
    processed: dueReminders.length,
    sent,
    failed
  };
}
