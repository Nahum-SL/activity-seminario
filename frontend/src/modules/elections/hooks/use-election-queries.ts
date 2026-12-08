import { useQuery } from '@tanstack/react-query';
import { getElection, getElections } from '../api/elections.api';

/**
 * Keys for caching election data
 */
export const electionKeys = {
  all: ['elections'] as const,
  detail: (id: number) => [...electionKeys.all, 'detail', id] as const,
};

/**
 * Hook to fetch all elections. The query is refetched every 30 seconds to keep the data up to date.
 * @returns
 */
export const useElections = () =>
  useQuery({
    queryKey: electionKeys.all,
    queryFn: ({ signal }) => getElections(signal),
    refetchInterval: 30_000, // phases change with time
  });

/**
 * Hook to fetch a single election by ID.
 * @param id
 * @returns
 */
export const useElection = (id: number) =>
  useQuery({
    queryKey: electionKeys.detail(id),
    queryFn: ({ signal }) => getElection(id, signal),
  });