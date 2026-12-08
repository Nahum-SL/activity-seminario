import { useQuery } from '@tanstack/react-query';
// API
import { getResults } from '../api/results.api';

// Hook to fetch the results of a specific election by its ID
export const useResults = (electionId: number) =>
  useQuery({
    queryKey: ['results', electionId] as const,
    queryFn: ({ signal }) => getResults(electionId, signal),
  });