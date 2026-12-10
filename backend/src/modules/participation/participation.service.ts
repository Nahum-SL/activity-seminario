import { NotFoundError } from "../../shared/errors/AppError.js";
import { hasEnded, hasStarted } from "../../shared/utils/votingWindow.js";
// REPOSITORIES
import * as repository from "./participation.repository.js";
// --- ELECTIONS
import * as electionsRepository from "../elections/elections.repository.js";
// TYPES
import type {
  LookupInput,
  ParticipationReport,
} from "./participation.types.js";

/**
 * Search by employee DNI
 * @param param
 * @returns 
 */
export async function lookupByDni({
  dni,
}: LookupInput): Promise<ParticipationReport> {
  const employee = await repository.findEmployeeByDni(dni);
  if (!employee) throw new NotFoundError("Employee not found");

  const [elections, votes] = await Promise.all([
    electionsRepository.findAll(),
    repository.findVotesByEmployee(employee.id),
  ]);

  const votesByElection = new Map(
    votes.map(({ electionId, ...vote }) => [electionId, vote]),
  );

  return {
    employee: {
      dni,
      firstName: employee.firstName,
      lastName: employee.lastName,
    },
    participations: elections
      .filter(
        (election) => election.status === "PUBLISHED" && hasStarted(election),
      )
      .map((election) => ({
        election: {
          id: election.id,
          title: election.title,
          votingDate: election.votingDate,
          phase: hasEnded(election) ? ("CLOSED" as const) : ("OPEN" as const),
        },
        // To expose participation only, replace this with `voted: votesByElection.has(election.id)`.
        vote: votesByElection.get(election.id) ?? null,
      })),
  };
}
