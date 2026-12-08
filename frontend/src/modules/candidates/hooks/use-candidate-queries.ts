import { useQuery } from '@tanstack/react-query';
import { getCandidates } from '../api/candidates.api';

/**
 * Cache keys for candidate data, organized by election ID.
 */
export const candidateKeys = {
  byElection: (electionId: number) => ['candidates', electionId] as const,
};

/**
 * Hook to fetch candidates for a specific election.
 * @param electionId - The ID of the election for which to fetch candidates.
 * @returns A query object containing the candidates data and query status.
 */
export const useCandidates = (electionId: number) =>
  useQuery({
    queryKey: candidateKeys.byElection(electionId),
    queryFn: ({ signal }) => getCandidates(electionId, signal),
  });