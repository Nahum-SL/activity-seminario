import type { z } from "zod";
import type { electionInputSchema } from "./elections.schema.js";

export type ElectionInput = z.infer<typeof electionInputSchema>;
export type ElectionStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";
export type ElectionPhase =
  | "DRAFT"
  | "CANCELLED"
  | "SCHEDULED"
  | "OPEN"
  | "CLOSED";

export interface Election extends ElectionInput {
  id: number;
  status: ElectionStatus;
  createdAt: string;
}

export interface ElectionResponse extends Election {
  phase: ElectionPhase;
}
