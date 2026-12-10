import db from "../../database/knex.js";
// TYPES
import type { EmployeeSummary, VoteDetail } from "./participation.types.js";

/**
 * Finds an employee by their DNI (Documento Nacional de Identidad).
 * @param dni
 * @returns
 */
export async function findEmployeeByDni(
  dni: string,
): Promise<EmployeeSummary | undefined> {
  return db("employees").where({ dni }).first({
    id: "id",
    firstName: "first_name",
    lastName: "last_name",
  });
}

/**
 * Finds all votes cast by a specific employee.
 * @param employeeId
 * @returns
 */
export async function findVotesByEmployee(
  employeeId: number,
): Promise<VoteDetail[]> {
  return (
    db("votes as v")
      // The composite join mirrors the FK: the candidate must belong to the vote's election.
      .join("candidates as c", (join) => {
        join
          .on("c.id", "v.candidate_id")
          .andOn("c.election_id", "v.election_id");
      })
      .where("v.employee_id", employeeId)
      .select({
        electionId: "v.election_id",
        candidateId: "c.id",
        candidateName: "c.name",
        candidateSlogan: "c.slogan",
        votedAt: "v.voted_at",
      })
  );
}
