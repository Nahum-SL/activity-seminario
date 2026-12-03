import { apiClient } from '@/shared/lib/api-client';
import type { ElectionInput } from '../schemas/election.schema';
import type { Election, ElectionAction } from '../types';

export const getElections = (signal?: AbortSignal) =>
  apiClient<Election[]>('/elections', { signal });

export const saveElection = ({ id, input }: { id?: number; input: ElectionInput }) =>
  apiClient<Election>(id ? `/elections/${id}` : '/elections', {
    method: id ? 'PUT' : 'POST',
    body: input,
  });

export const runElectionAction = ({ id, action }: { id: number; action: ElectionAction }) =>
  apiClient<Election>(`/elections/${id}/${action}`, { method: 'POST' });