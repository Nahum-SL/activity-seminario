export interface CandidateTally {
  id: number;
  name: string;
  slogan: string;
  votes: number;
}

export interface ElectionResults {
  election: { id: number; title: string; periodStart: string; periodEnd: string };
  totalVotes: number;
  registeredEmployees: number;
  turnoutPercentage: number;
  candidates: (CandidateTally & { percentage: number })[];
  winnerIds: number[]; // more than one means a tie
}