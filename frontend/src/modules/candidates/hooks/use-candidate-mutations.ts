import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteCandidate, saveCandidate } from '../api/candidates.api';
import { candidateKeys } from './use-candidate-queries';

// onSettled: after a 409 (for example, the election was published) the cache is stale.
function useCandidateMutation<TInput extends { electionId: number }, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: (_data, _error, { electionId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: candidateKeys.byElection(electionId) }),
        queryClient.invalidateQueries({ queryKey: ['elections'] }),
      ]),
  });
}

/**
 * Hooks for candidate mutations (save and delete).
 * @returns 
 */
export const useSaveCandidate = () => useCandidateMutation(saveCandidate);
export const useDeleteCandidate = () => useCandidateMutation(deleteCandidate);