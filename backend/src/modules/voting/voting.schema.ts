import { z } from 'zod';
// UTIL
import { formatDni } from '../../shared/utils/formatDni.js';

// No coercion: in a JSON body, `true` must not become 1.
export const eligibilitySchema = z.strictObject({
  dni: formatDni,
  electionId: z.number().int().positive(),
});

export const castVoteSchema = eligibilitySchema.extend({
  candidateId: z.number().int().positive(),
});