// Interface for the candidate data structure.
export interface Candidate {
  id: number;
  name: string;
  slogan: string;
  proposals: string[];
}

// Shape expected by the API.
export interface CandidateInput {
  name: string;
  slogan: string;
  proposals: string[];
}

// Threshold for the maximum number of candidates permitted per election
export const MAX_CANDIDATES = 5;