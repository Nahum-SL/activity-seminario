export interface CandidateResult {
  id: number;
  name: string;
  slogan: string;
  votes: number;
  percentage: number;
}

export interface ElectionResults {
  election: { id: number; title: string; periodStart: string; periodEnd: string };
  totalVotes: number;
  registeredEmployees: number;
  turnoutPercentage: number;
  candidates: CandidateResult[];
  winnerIds: number[]; // more than one means a tie; empty means no votes
}