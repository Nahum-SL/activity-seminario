import { useMutation } from '@tanstack/react-query';
// API
import { castVote, checkEligibility } from '../api/voting.api';

// Mutations, not queries: nothing is cached, and nothing is retried (see query-client).
export const useCheckEligibility = () => useMutation({ mutationFn: checkEligibility });
export const useCastVote = () => useMutation({ mutationFn: castVote });