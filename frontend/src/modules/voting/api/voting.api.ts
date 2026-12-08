import { apiClient } from '@/shared/lib/api-client';

interface EligibilityInput {
  dni: string;
  electionId: number;
}

/**
 * Checks if a user is eligible to vote in a specific election based on their DNI and the election ID.
 * @param input 
 * @returns 
 */
export const checkEligibility = (input: EligibilityInput) =>
  apiClient<{ eligible: true }>('/voting/eligibility', { method: 'POST', body: input });

/**
 * Casts a vote for a specific candidate in an election, given the user's eligibility information and the candidate's ID.
 * @param input
 * @returns 
 */
export const castVote = (input: EligibilityInput & { candidateId: number }) =>
  apiClient<{ message: string }>('/voting/votes', { method: 'POST', body: input });