import { useQuery } from '@tanstack/react-query';
import { getElections } from '../api/elections.api';

export const electionKeys = { all: ['elections'] as const };

export const useElections = () =>
  useQuery({
    queryKey: electionKeys.all,
    queryFn: ({ signal }) => getElections(signal),
    refetchInterval: 30_000, // phases change with time
  });