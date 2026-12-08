import { useMutation, useQueryClient } from "@tanstack/react-query";
import { runElectionAction, saveElection } from "../api/elections.api";
import { electionKeys } from "./use-election-queries";

// onSettled: after a 409 the cached phase is probably stale, so refetch too.
function useElectionMutation<TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: electionKeys.all }),
  });
}

/**
 * Hook to save an election (create or update). 
 * @returns 
 */
export const useSaveElection = () => useElectionMutation(saveElection);

/**
 * Hook to run an election action (publish or cancel).
 * @returns 
 */
export const useElectionAction = () => useElectionMutation(runElectionAction);
