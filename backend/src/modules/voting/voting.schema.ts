import { z } from 'zod';

// No coercion: in a JSON body, `true` must not become 1.
export const eligibilitySchema = z.strictObject({
  dni: z.string().regex(/^\d{8}$/, 'DNI must be exactly 8 digits'),
  electionId: z.number().int().positive(),
});

export const castVoteSchema = eligibilitySchema.extend({
  candidateId: z.number().int().positive(),
});