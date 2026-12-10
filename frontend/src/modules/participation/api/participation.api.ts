import { apiClient } from '@/shared/lib/api-client';
// TYPES
import type { ParticipationReport } from '../types';

// GET
export const lookupParticipation = (dni: string) =>
  apiClient<ParticipationReport>('/participation/lookup', { method: 'POST', body: { dni } });