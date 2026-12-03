import db from "../../database/knex.js";
import type { CandidateTally } from "./results.types.js";

/**
 * Tally votes for each candidate in a specific election.
 * @param electionId 
 * @returns 
 */
export async function tallyByElection(
  electionId: number,
): Promise<CandidateTally[]> {
  // LEFT JOIN keeps candidates with zero votes.
  const rows = (await db("candidates as c")
    .leftJoin("votes as v", (join) => {
      join.on("v.candidate_id", "c.id").andOn("v.election_id", "c.election_id");
    })
    .where("c.election_id", electionId)
    .groupBy("c.id", "c.name", "c.slogan")
    .select("c.id", "c.name", "c.slogan")
    .count({ votes: "v.id" })
    .orderBy([
      { column: "votes", order: "desc" },
      { column: "c.id" },
    ])) as unknown as CandidateTally[];

  return rows.map((row) => ({ ...row, votes: Number(row.votes) }));
}

/**
 * Count the total number of employees.
 * @returns 
 */
export async function countEmployees(): Promise<number> {
  const rows = await db("employees").count({ total: "*" });
  return Number(rows[0]?.total ?? 0);
}
