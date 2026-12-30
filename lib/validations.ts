import { z } from "zod"

export const goalSchema = z.object({
  category: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  targetDate: z.string().datetime(),
  progressPercentage: z.number().min(0).max(100).default(0),
})

export const milestoneSchema = z.object({
  goalId: z.string().uuid(),
  title: z.string().min(1).max(200),
  dueDate: z.string().datetime().optional(),
})

export const exerciseSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  title: z.string().min(1).max(200),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  duration: z.number().int().positive(),
  type: z.string().min(1).max(50),
  date: z.string().datetime().optional(),
})

export const taskSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().optional(),
  date: z.string().datetime(),
  isAllDay: z.boolean().default(true),
  time: z.string().optional(),
})

export const eventSchema = z.object({
  title: z.string().min(1).max(300),
  type: z.enum(["EXAM", "EVENT", "BIRTHDAY"]),
  startDateTime: z.string().datetime(),
  endDateTime: z.string().datetime(),
  location: z.string().optional(),
  description: z.string().optional(),
  reminderBefore: z.number().int().min(0).default(60),
})

export const attendanceSchema = z.object({
  subject: z.string().min(1).max(200),
  totalClasses: z.number().int().nonnegative().default(0),
  attendedClasses: z.number().int().nonnegative().default(0),
})

export const notificationSchema = z.object({
  title: z.string().min(1).max(300),
  message: z.string().optional(),
  type: z.string().min(1),
  channel: z.enum(["IN_APP", "EMAIL"]),
  scheduledFor: z.string().datetime(),
})

export type GoalInput = z.infer<typeof goalSchema>
export type MilestoneInput = z.infer<typeof milestoneSchema>
export type ExerciseInput = z.infer<typeof exerciseSchema>
export type TaskInput = z.infer<typeof taskSchema>
export type EventInput = z.infer<typeof eventSchema>
export type AttendanceInput = z.infer<typeof attendanceSchema>
export type NotificationInput = z.infer<typeof notificationSchema>
