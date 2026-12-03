import type { z } from "zod";
import type { candidateInputSchema } from "./candidates.schema.js";

export type CandidateInput = z.infer<typeof candidateInputSchema>;

export interface Candidate extends CandidateInput {
  id: number;
}
