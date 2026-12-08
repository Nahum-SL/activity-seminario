import { apiClient } from '@/shared/lib/api-client';
// TYPES
import type { Candidate, CandidateInput } from '../types';

// Base URL for candidate-related API endpoints
const base = (electionId: number) => `/elections/${electionId}/candidates`;

/**
 * Get the list of candidates for a specific election.
 * @param electionId 
 * @param signal 
 * @returns 
 */
export const getCandidates = (electionId: number, signal?: AbortSignal) =>
  apiClient<Candidate[]>(base(electionId), { signal });

/**
 * Save a candidate for a specific election. 
 * If candidateId is provided, it updates the existing candidate; otherwise, it creates a new one.
 * @param param0 
 * @returns 
 */
export const saveCandidate = ({
  electionId,
  candidateId,
  input,
}: {
  electionId: number;
  candidateId?: number;
  input: CandidateInput;
}) =>
  apiClient<Candidate>(candidateId ? `${base(electionId)}/${candidateId}` : base(electionId), {
    method: candidateId ? 'PUT' : 'POST',
    body: input,
  });

/**
 * Delete a candidate for a specific election.
 * @param param0
 * @returns 
 */
export const deleteCandidate = ({
  electionId,
  candidateId,
}: {
  electionId: number;
  candidateId: number;
}) => apiClient<void>(`${base(electionId)}/${candidateId}`, { method: 'DELETE' });