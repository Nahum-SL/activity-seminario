import { apiClient } from '@/shared/lib/api-client';
// TYPES
import type { ElectionResults } from '../types';
// Get the results of a specific election by its ID
export const getResults = (electionId: number, signal?: AbortSignal) =>
  apiClient<ElectionResults>(`/elections/${electionId}/results`, { signal });