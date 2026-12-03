import type { z } from 'zod';
import type { castVoteSchema, eligibilitySchema } from './voting.schema.js';

export type EligibilityInput = z.infer<typeof eligibilitySchema>;
export type CastVoteInput = z.infer<typeof castVoteSchema>;

export interface VoteRecord {
  electionId: number;
  employeeId: number;
  candidateId: number;
}