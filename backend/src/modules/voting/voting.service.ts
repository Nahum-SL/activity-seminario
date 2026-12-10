import db from "../../database/knex.js";
// HANDLER ERRORS
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../shared/errors/AppError.js";
import { withConflictHandling } from "../../shared/utils/withConflictHandling.js";
// UTILS
import { isVotingOpen } from "../../shared/utils/votingWindow.js";
// REPOSITORIES
import * as repository from "./voting.repository.js";
// --- ELECTIONS REPOSITORY
import * as electionsRepository from "../elections/elections.repository.js";
// TYPES
import type { CastVoteInput, EligibilityInput } from "./voting.types.js";
// -- ELECTIONS TYPES
import type { Election } from "../elections/elections.types.js";

const ALREADY_VOTED = "Employee has already voted";

/**
 * Asserts that the election is open for voting.
 * @param election
 * @throws NotFoundError if the election does not exist.
 * @throws ConflictError if the election is not open for voting.
 * @param electionId
 * @returns
 */
function assertVotingOpen(
  election: Election | undefined,
): asserts election is Election {
  if (!election) throw new NotFoundError("Election not found");
  if (election.status !== "PUBLISHED" || !isVotingOpen(election)) {
    throw new ConflictError("Voting is not open");
  }
}

/**
 * UX pre-check only. It does not guarantee that the later vote will succeed.
 * @param param
 */
export async function checkEligibility({
  dni,
  electionId,
}: EligibilityInput): Promise<void> {
  assertVotingOpen(await electionsRepository.findById(electionId));

  const employeeId = await repository.findEmployeeId(dni);
  if (employeeId === undefined) throw new NotFoundError("Employee not found");

  if (await repository.hasVoted(electionId, employeeId)) {
    throw new ConflictError(ALREADY_VOTED);
  }
}

/**
 * Casts a vote for a candidate in a specific election.
 * @param param
 */
export async function castVote({
  dni,
  electionId,
  candidateId,
}: CastVoteInput): Promise<void> {
  await db.transaction(async (trx) => {
    // Every rule is re-validated: the client cannot be trusted.
    assertVotingOpen(
      await electionsRepository.findByIdForShare(electionId, trx),
    );

    const employeeId = await repository.findEmployeeId(dni, trx);
    if (employeeId === undefined) throw new NotFoundError("Employee not found");

    if (
      !(await repository.candidateBelongsToElection(
        candidateId,
        electionId,
        trx,
      ))
    ) {
      throw new ValidationError(
        [
          {
            field: "candidateId",
            message: "Candidate does not belong to this election",
          },
        ],
        "Validation failed",
      );
    }

    // UNIQUE (employee_id, election_id) is the real double-vote guard.
    await withConflictHandling(
      () => repository.insertVote({ electionId, employeeId, candidateId }, trx),
      ALREADY_VOTED,
    );
  });
}
