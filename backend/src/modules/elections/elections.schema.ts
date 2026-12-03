import { z } from "zod";

const timeSchema = z.iso
  .time({ precision: -1 })
  .transform((value) => `${value}:00`); // HH:mm

export const electionInputSchema = z
  .strictObject({
    title: z.string().trim().min(1).max(150),
    objective: z.string().trim().min(1).max(2000),
    votingDate: z.iso.date(),
    startTime: timeSchema,
    endTime: timeSchema,
    periodStart: z.iso.date(),
    periodEnd: z.iso.date(),
  })
  .refine((v) => v.endTime > v.startTime, {
    path: ["endTime"],
    message: "End time must be after start time",
  })
  .refine((v) => v.periodEnd >= v.periodStart, {
    path: ["periodEnd"],
    message: "Period end must not precede period start",
  });
