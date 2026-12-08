// SCHEMA
import type { ElectionInput } from './schemas/election.schema';
// ElectionPhase type representing the different phases of an election
export type ElectionPhase = 'DRAFT' | 'SCHEDULED' | 'OPEN' | 'CLOSED' | 'CANCELLED';
// Election interface extends ElectionInput and adds id, phase, and createdAt properties
export interface Election extends ElectionInput {
  id: number;
  phase: ElectionPhase;
  createdAt: string;
}
// Filters for fetching elections, including pagination, search, and phase filtering
export type ElectionAction = 'publish' | 'cancel';