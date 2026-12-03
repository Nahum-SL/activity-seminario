import type { Knex } from "knex";
import db from "../../database/knex.js";
// TYPES
import type { VoteRecord } from "./voting.types.js";

/**
 * Finds the ID of an employee by their DNI.
 * @param dni
 * @param executor
 * @returns
 */
export async function findEmployeeId(
  dni: string,
  executor: Knex = db,
): Promise<number | undefined> {
  const row = await executor("employees").where({ dni }).first("id");
  return row?.id;
}

/**
 * Checks if an employee has already voted in a specific election.
 * @param electionId
 * @param employeeId
 * @returns
 */
export async function hasVoted(
  electionId: number,
  employeeId: number,
): Promise<boolean> {
  const row = await db("votes")
    .where({ election_id: electionId, employee_id: employeeId })
    .first("id");
  return row !== undefined;
}

/**
 * Checks if a candidate belongs to a specific election.
 * @param candidateId
 * @param electionId
 * @param trx
 * @returns
 */
export async function candidateBelongsToElection(
  candidateId: number,
  electionId: number,
  trx: Knex.Transaction,
): Promise<boolean> {
  const row = await trx("candidates")
    .where({ id: candidateId, election_id: electionId })
    .first("id");
  return row !== undefined;
}
/**
 * Inserts a new vote into the database.
 * @param vote
 * @param trx
 */
export async function insertVote(
  vote: VoteRecord,
  trx: Knex.Transaction,
): Promise<void> {
  await trx("votes").insert({
    election_id: vote.electionId,
    employee_id: vote.employeeId,
    candidate_id: vote.candidateId,
  });
}
