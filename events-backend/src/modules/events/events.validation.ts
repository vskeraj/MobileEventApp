import { z } from "zod";

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format");

export const eventIdParamSchema = z.object({
  id: z.string().min(1, "Event id is required")
});

export const createEventSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters"),
  description: z.string().trim().optional(),
  date: dateString,
  time: z.string().trim().min(1, "Time is required"),
  location: z.string().trim().min(1, "Location is required")
});

export const updateEventSchema = createEventSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field is required"
);
