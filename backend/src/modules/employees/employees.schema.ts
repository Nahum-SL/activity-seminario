import { z } from "zod";

// UTIL
import { formatDni } from "../../shared/utils/formatDni.js";

export const employeeInputSchema = z.strictObject({
  dni: formatDni,
  firstName: z.string().trim().min(1).max(120),
  lastName: z.string().trim().min(1).max(120),
  gender: z.enum(["M", "F"]),
  birthDate: z.iso
    .date()
    .refine(
      (value) =>
        value >= "1900-01-01" && value < new Date().toISOString().slice(0, 10),
      {
        message: "Birth date is out of range",
      },
    ),
  contractType: z.enum(["DIRECT", "THIRD_PARTY"]),
});

export const employeeIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const listEmployeesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(120).optional(),
});
