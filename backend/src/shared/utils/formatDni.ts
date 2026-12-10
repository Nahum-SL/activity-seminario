import {z} from "zod";

/**
 * Format by DNI
 */
export const formatDni = z
  .string()
  .regex(/^\d{8}$/, "DNI must contain exactly 8 digits");