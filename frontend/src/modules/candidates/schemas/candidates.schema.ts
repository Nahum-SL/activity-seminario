import { z } from 'zod';

/**
 * Creates a validation schema for required text fields with a maximum length.
 * @param max
 * @returns
 */
const requiredText = (max: number) =>
  z.string().trim().min(1, 'Campo obligatorio').max(max, `Máximo ${max} caracteres`);

// Validation schema for candidate form
export const MIN_PROPOSALS = 3;
export const MAX_PROPOSALS = 20;

// Proposals are wrapped in objects because useFieldArray does not support primitive arrays.
export const candidateFormSchema = z.object({
  name: requiredText(120),
  slogan: requiredText(191),
  proposals: z
    .array(z.object({ text: requiredText(500) }))
    .min(MIN_PROPOSALS, `Registra al menos ${MIN_PROPOSALS} propuestas`)
    .max(MAX_PROPOSALS),
});

export type CandidateFormValues = z.infer<typeof candidateFormSchema>;