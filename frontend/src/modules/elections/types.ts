import type { ElectionInput } from './schemas/election.schema';

export type ElectionPhase = 'DRAFT' | 'SCHEDULED' | 'OPEN' | 'CLOSED' | 'CANCELLED';

export interface Election extends ElectionInput {
  id: number;
  phase: ElectionPhase;
  createdAt: string;
}

export type ElectionAction = 'publish' | 'cancel';