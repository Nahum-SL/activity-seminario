import type { Knex } from "knex";
import db from "../../database/knex.js";
// TYPES - ELECTIONS
import type {
  Election,
  ElectionInput,
  ElectionStatus,
} from "./elections.types.js";
// ============
// CONSTANTS
// ============
const TABLE = "elections";

const COLUMNS = {
  id: "id",
  title: "title",
  objective: "objective",
  votingDate: "voting_date",
  startTime: "start_time",
  endTime: "end_time",
  periodStart: "period_start",
  periodEnd: "period_end",
  status: "status",
  createdAt: "created_at",
};

const toRow = (input: ElectionInput) => ({
  title: input.title,
  objective: input.objective,
  voting_date: input.votingDate,
  start_time: input.startTime,
  end_time: input.endTime,
  period_start: input.periodStart,
  period_end: input.periodEnd,
});

/**
 * Lista todos los registros de la tabla Election
 * @returns
 */
export async function findAll(): Promise<Election[]> {
  return db(TABLE)
    .select(COLUMNS)
    .orderBy([
      { column: "voting_date", order: "desc" },
      { column: "id", order: "desc" },
    ]);
}

export async function findById(id: number): Promise<Election | undefined> {
  return db(TABLE).select(COLUMNS).where({ id }).first();
}

export async function findByIdForUpdate(
  id: number,
  trx: Knex.Transaction,
): Promise<Election | undefined> {
  return trx(TABLE).select(COLUMNS).where({ id }).forUpdate().first();
}

export async function insert(input: ElectionInput): Promise<number> {
  const [id] = await db(TABLE).insert(toRow(input));

  if (id === undefined) {
    throw new Error("Employee insertion did not return an ID");
  }

  return id;
}

export async function update(
  id: number,
  input: ElectionInput,
  trx: Knex.Transaction,
) {
  await trx(TABLE).where({ id }).update(toRow(input));
}
/**
 * Sets the status of an election.
 * @param id 
 * @param status 
 * @param trx 
 */
export async function setStatus(
  id: number,
  status: ElectionStatus,
  trx: Knex.Transaction,
) {
  await trx(TABLE).where({ id }).update({ status });
}

/**
 * Counts the number of proposals for each candidate in the election.
 * @param electionId 
 * @param trx 
 * @returns 
 */
export async function countProposalsByCandidate(
  electionId: number,
  trx: Knex.Transaction,
): Promise<number[]> {
  const rows = (await trx("candidates as c")
    .leftJoin("proposals as p", "p.candidate_id", "c.id")
    .where("c.election_id", electionId)
    .groupBy("c.id")
    .select("c.id")
    .count({ total: "p.id" })) as unknown as { total: number | string }[];

  return rows.map((row) => Number(row.total));
}

/**
 * Shared lock: voters proceed in parallel, while publish/cancel must wait.
 * @param id 
 * @param trx 
 * @returns 
 */
export async function findByIdForShare(
  id: number,
  trx: Knex.Transaction,
): Promise<Election | undefined> {
  return trx(TABLE).select(COLUMNS).where({ id }).forShare().first();
}