import { z } from 'zod';

export const lookupSchema = z.object({
  dni: z.string().regex(/^\d{8}$/, 'El DNI debe tener 8 dígitos'),
});

export type LookupForm = z.infer<typeof lookupSchema>;