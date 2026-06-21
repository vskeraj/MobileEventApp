import { z } from "zod";

export const participantParamsSchema = z.object({
  id: z.string().min(1, "Event id is required"),
  bookingId: z.string().min(1, "Booking id is required")
});

export const eventParticipantParamsSchema = z.object({
  id: z.string().min(1, "Event id is required")
});

export const bookingParamsSchema = z.object({
  bookingId: z.string().min(1, "Booking id is required")
});
