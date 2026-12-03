import { z } from "zod";

export const candidateInputSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  slogan: z.string().trim().min(1).max(191),
  proposals: z.array(z.string().trim().min(1).max(500)).min(3).max(20),
});

export const electionParamsSchema = z.object({
  electionId: z.coerce.number().int().positive(),
});

export const candidateParamsSchema = electionParamsSchema.extend({
  candidateId: z.coerce.number().int().positive(),
});
