import type { z } from "zod";
import type { lookupSchema } from "./participation.schema.js";

export type LookupInput = z.infer<typeof lookupSchema>;

/**
 * Represents a summary of an employee's information.
 */
export interface EmployeeSummary {
  id: number;
  firstName: string;
  lastName: string;
}

/**
 * Represents the details of a vote cast by an employee.
 */
export interface VoteDetail {
  electionId: number;
  candidateId: number;
  candidateName: string;
  candidateSlogan: string;
  votedAt: string;
}

/**
 * Represents an entry in the participation log for a specific election.
 */
export interface ParticipationEntry {
  election: {
    id: number;
    title: string;
    votingDate: string;
    phase: "OPEN" | "CLOSED";
  };
  vote: Omit<VoteDetail, "electionId"> | null;
}

/**
 * Represents a report of an employee's participation in various elections.
 */
export interface ParticipationReport {
  employee: { dni: string; firstName: string; lastName: string };
  participations: ParticipationEntry[];
}
