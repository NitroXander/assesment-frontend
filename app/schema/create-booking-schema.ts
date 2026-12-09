import * as z from "zod";

export const createBookingSchema = z
  .object({
    roomId: z
      .number({ message: "Please select a room" })
      .min(1, { message: "Please select a room" }),
    title: z
      .string()
      .trim()
      .min(1, { message: "Booking title is required" })
      .min(3, { message: "Title must be at least 3 characters" })
      .max(100, { message: "Title must be less than 100 characters" }),
    bookedBy: z
      .string()
      .trim()
      .min(1, { message: "Booked by is required" })
      .min(2, { message: "Name must be at least 2 characters" })
      .max(60, { message: "Name must be less than 60 characters" }),
    date: z.string().min(1, { message: "Date is required" }),
    startTime: z.string().min(1, { message: "Start time is required" }),
    endTime: z.string().min(1, { message: "End time is required" }),
    attendeeCount: z
      .number({ message: "Attendee count is required" })
      .int({ message: "Attendee count must be a whole number" })
      .min(1, { message: "Attendee count must be at least 1" }),
  })
  .superRefine((data, ctx) => {
    if (!data.date || !data.startTime || !data.endTime) return;

    const start = new Date(`${data.date}T${data.startTime}:00`);
    const end = new Date(`${data.date}T${data.endTime}:00`);

    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: "Invalid start date or time",
      });
      return;
    }

    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Invalid end date or time",
      });
      return;
    }

    if (start <= new Date()) {
      ctx.addIssue({
        code: "custom",
        path: ["startTime"],
        message: "Booking cannot be created in the past",
      });
    }

    const durationMinutes = (end.getTime() - start.getTime()) / (1000 * 60);

    if (durationMinutes <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "End time must be after start time",
      });
      return;
    }

    if (durationMinutes < 15) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Booking duration must be at least 15 minutes",
      });
    }

    if (durationMinutes > 240) {
      ctx.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "Booking duration cannot exceed 4 hours",
      });
    }
  });

export type CreateBookingForm = z.infer<typeof createBookingSchema>;
