import { z } from "zod";

export const registerNotificationTokenSchema = z.object({
  expoPushToken: z.string().min(1, "Expo push token is required")
});

export const sendEventReminderSchema = z.object({
  eventId: z.string().min(1, "Event id is required")
});
