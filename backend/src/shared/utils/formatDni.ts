import {z} from "zod";

/**
 * Format by DNI, for the use of the schemes
 */
export const formatDni = z
  .string()
  .regex(/^\d{8}$/, "DNI must contain exactly 8 digits");