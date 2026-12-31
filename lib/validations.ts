import { z } from "zod"

// Shared date coercion: API bodies carry ISO date strings from datetime-local
// / date / time inputs. Prisma accepts either a Date or an ISO string, so we
// keep them as strings here and let callers convert where needed (e.g. milestones).
const isoDateTime = z.string().datetime({
  message: "Expected a valid ISO date/time string",
})

export const goalSchema = z.object({
  category: z.string().min(1, "Category is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  targetDate: isoDateTime,
  progressPercentage: z
    .number()
    .int()
    .min(0, "Progress must be between 0 and 100")
    .max(100, "Progress must be between 0 and 100")
    .default(0),
  completed: z.boolean().optional(),
})

export const milestoneSchema = z.object({
  goalId: z.string().min(1, "Goal is required"),
  title: z.string().min(1, "Title is required"),
  dueDate: isoDateTime.optional().nullable(),
})

export const notificationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  message: z.string().optional().nullable(),
  type: z.enum(["EVENT", "EXAM", "BIRTHDAY", "GOAL", "REMINDER", "SYSTEM"]),
  channel: z.enum(["IN_APP", "EMAIL"]),
  scheduledFor: isoDateTime,
})

export const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.enum(["EXAM", "EVENT", "BIRTHDAY"]),
  startDateTime: isoDateTime,
  endDateTime: isoDateTime,
  location: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  reminderBefore: z.number().int().nonnegative().default(60),
  allDay: z.boolean().optional(),
})

export const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  date: isoDateTime,
  isAllDay: z.boolean().default(true),
  time: z.string().optional().nullable(),
})

export const exerciseSchema = z.object({
  dayOfWeek: z.number().int().min(0, "Day must be 0-6").max(6, "Day must be 0-6"),
  title: z.string().min(1, "Title is required"),
  time: z.string().min(1, "Time is required"),
  duration: z.number().int().positive("Duration must be greater than 0"),
  type: z.string().min(1, "Type is required"),
  isCompleted: z.boolean().optional(),
  date: isoDateTime.optional().nullable(),
})

export const journalEntrySchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title is too long"),
  content: z.string().min(1, "Entry is required"),
  mood: z.string().optional().nullable(),
  date: isoDateTime,
})

export const attendanceSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  totalClasses: z.number().int().nonnegative("Total classes must be 0 or more"),
  attendedClasses: z
    .number()
    .int()
    .nonnegative("Attended classes must be 0 or more"),
})

export const userProfileSchema = z.object({
  name: z.string().min(1, "Username is required").max(50, "Username is too long"),
  image: z.string().url("Enter a valid image URL").optional().nullable(),
})
