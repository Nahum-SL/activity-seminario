import { z } from 'zod';

/**
 * Schema for validating a DNI (Documento Nacional de Identidad) input.
 */
export const dniSchema = z.object({
  dni: z.string().regex(/^\d{8}$/, 'El DNI debe tener 8 dígitos'),
});

export type DniForm = z.infer<typeof dniSchema>;