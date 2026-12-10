// Represents the details of a vote by an employee
export interface VoteDetail {
  candidateId: number;
  candidateName: string;
  candidateSlogan: string;
  votedAt: string;
}

/**
 * Represents an entry in the participation log for a specific election.
 */
export interface ParticipationEntry {
  election: { id: number; title: string; votingDate: string; phase: 'OPEN' | 'CLOSED' };
  vote: VoteDetail | null;
}

/**
 * Represents a report of an employee's participation in various elections.
 */
export interface ParticipationReport {
  employee: { dni: string; firstName: string; lastName: string };
  participations: ParticipationEntry[];
}