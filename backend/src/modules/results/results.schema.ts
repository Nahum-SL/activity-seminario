import { z } from 'zod';

export const resultsParamsSchema = z.object({
  electionId: z.coerce.number().int().positive(),
});