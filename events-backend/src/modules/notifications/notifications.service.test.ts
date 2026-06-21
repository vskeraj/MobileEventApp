import bcrypt from "bcrypt";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "../../lib/prisma.js";
import { processDueEventReminders, sendEventReminder } from "./notifications.service.js";

const expoMock = vi.hoisted(() => ({
  sendPushNotificationsAsync: vi.fn()
}));

vi.mock("expo-server-sdk", () => {
  class Expo {
    static isExpoPushToken(token: string) {
      return token.startsWith("ExponentPushToken[");
    }

    chunkPushNotifications(messages: unknown[]) {
      return messages.length > 0 ? [messages] : [];
    }

    sendPushNotificationsAsync = expoMock.sendPushNotificationsAsync;
  }

  return { Expo };
});

const testEmails = new Set<string>();

async function createUser(role: string, suffix: string) {
  const email = `${role}-notification-${suffix}@example.com`;
  testEmails.add(email);

  return prisma.user.create({
    data: {
      name: `${role} ${suffix}`,
      email,
      passwordHash: await bcrypt.hash("Password123!", 4)
    }
  });
}

async function createEventFixture(options: { date: string; time: string }) {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const host = await createUser("host", suffix);
  const attendee = await createUser("attendee", suffix);
  const pendingAttendee = await createUser("pending", suffix);
  const event = await prisma.event.create({
    data: {
      title: "Scheduled Reminder Event",
      description: "Event for notification scheduling tests",
      date: new Date(`${options.date}T00:00:00.000Z`),
      time: options.time,
      location: "Notification Hall",
      hostId: host.id,
      inviteCode: `NOTIFY-${suffix.slice(-10)}`
    }
  });

  await prisma.booking.create({
    data: {
      eventId: event.id,
      userId: attendee.id,
      status: "approved"
    }
  });

  await prisma.booking.create({
    data: {
      eventId: event.id,
      userId: pendingAttendee.id,
      status: "pending"
    }
  });

  await prisma.notificationToken.create({
    data: {
      userId: attendee.id,
      expoPushToken: `ExponentPushToken[approved-${suffix}]`
    }
  });

  await prisma.notificationToken.create({
    data: {
      userId: pendingAttendee.id,
      expoPushToken: `ExponentPushToken[pending-${suffix}]`
    }
  });

  return {
    host,
    event
  };
}

beforeEach(() => {
  expoMock.sendPushNotificationsAsync.mockResolvedValue([{ status: "ok" }]);
  expoMock.sendPushNotificationsAsync.mockClear();
});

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

describe("notification reminder scheduling", () => {
  it("schedules a future event reminder without sending immediately", async () => {
    const fixture = await createEventFixture({
      date: "2030-04-05",
      time: "09:30"
    });

    const response = await sendEventReminder(
      fixture.host.id,
      fixture.event.id,
      new Date("2030-04-05T09:29:00")
    );

    expect(response.scheduled).toBe(true);
    expect(response.sentNow).toBe(false);
    expect(response.reminder.status).toBe("pending");
    expect(response.reminder.scheduledFor).toBe(new Date("2030-04-05T09:30:00").toISOString());
    expect(expoMock.sendPushNotificationsAsync).not.toHaveBeenCalled();

    const reminders = await prisma.eventReminder.findMany({
      where: { eventId: fixture.event.id }
    });
    expect(reminders).toHaveLength(1);
  });

  it("sends due reminders to approved participants only", async () => {
    const fixture = await createEventFixture({
      date: "2030-04-05",
      time: "15:00"
    });

    await sendEventReminder(fixture.host.id, fixture.event.id, new Date("2030-04-05T14:59:00"));
    const result = await processDueEventReminders(new Date("2030-04-05T15:00:00"));

    expect(result).toEqual({
      processed: 1,
      sent: 1,
      failed: 0
    });
    expect(expoMock.sendPushNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(expoMock.sendPushNotificationsAsync).toHaveBeenCalledWith([
      expect.objectContaining({
        to: expect.stringContaining("approved-"),
        title: "Reminder: Scheduled Reminder Event",
        data: {
          eventId: fixture.event.id
        }
      })
    ]);

    const reminder = await prisma.eventReminder.findUniqueOrThrow({
      where: { eventId: fixture.event.id }
    });
    expect(reminder.status).toBe("sent");
    expect(reminder.sentAt).toBeTruthy();
  });

  it("does not create duplicate reminders for the same event", async () => {
    const fixture = await createEventFixture({
      date: "2030-04-05",
      time: "21:45"
    });

    await sendEventReminder(fixture.host.id, fixture.event.id, new Date("2030-04-05T21:00:00"));
    await sendEventReminder(fixture.host.id, fixture.event.id, new Date("2030-04-05T21:10:00"));

    const reminders = await prisma.eventReminder.findMany({
      where: { eventId: fixture.event.id }
    });
    expect(reminders).toHaveLength(1);
    expect(reminders[0]?.scheduledFor.toISOString()).toBe(
      new Date("2030-04-05T21:45:00").toISOString()
    );
  });
});
