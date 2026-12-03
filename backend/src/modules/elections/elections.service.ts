import type { Knex } from "knex";
import db from "../../database/knex.js";
// ================
// HANDLER ERRORS
// ================
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../shared/errors/AppError.js";
// ================
// UTILS
// ================
import { hasEnded, hasStarted } from "../../shared/utils/votingWindow.js";
// ================
// REPOSITORY
// ================
import * as repository from "./elections.repository.js";
import type {
  Election,
  ElectionInput,
  ElectionPhase,
  ElectionResponse,
} from "./elections.types.js";

const getPhase = (election: Election): ElectionPhase => {
  if (election.status !== "PUBLISHED") return election.status;
  if (hasEnded(election)) return "CLOSED";
  return hasStarted(election) ? "OPEN" : "SCHEDULED";
};

const toResponse = (election: Election): ElectionResponse => ({
  ...election,
  startTime: election.startTime.slice(0, 5),
  endTime: election.endTime.slice(0, 5),
  phase: getPhase(election),
});

const assertNotEnded = (election: ElectionInput) => {
  if (hasEnded(election)) {
    throw new ValidationError(
      [{ field: "votingDate", message: "Voting window is already over" }],
      "Validation failed",
    );
  }
};

// Every state change locks the row, so concurrent writes are serialized.
async function withLockedElection(
  id: number,
  action: (election: Election, trx: Knex.Transaction) => Promise<void>,
): Promise<ElectionResponse> {
  await db.transaction(async (trx) => {
    const election = await repository.findByIdForUpdate(id, trx);
    if (!election) throw new NotFoundError("Election not found");
    await action(election, trx);
  });
  return getById(id);
}

export async function list(): Promise<ElectionResponse[]> {
  return (await repository.findAll()).map(toResponse);
}

export async function getById(id: number): Promise<ElectionResponse> {
  const election = await repository.findById(id);
  if (!election) throw new NotFoundError("Election not found");
  return toResponse(election);
}

export async function create(input: ElectionInput): Promise<ElectionResponse> {
  assertNotEnded(input);
  return getById(await repository.insert(input));
}

export function update(id: number, input: ElectionInput) {
  return withLockedElection(id, async (election, trx) => {
    if (election.status !== "DRAFT")
      throw new ConflictError("Only drafts can be edited");
    assertNotEnded(input);
    await repository.update(id, input, trx);
  });
}

export function publish(id: number) {
  return withLockedElection(id, async (election, trx) => {
    if (election.status !== "DRAFT")
      throw new ConflictError("Only drafts can be published");
    assertNotEnded(election);

    const proposalCounts = await repository.countProposalsByCandidate(id, trx);
    if (proposalCounts.length < 2 || proposalCounts.length > 5) {
      throw new ConflictError("An election needs between 2 and 5 candidates");
    }
    if (proposalCounts.some((total) => total < 3)) {
      throw new ConflictError("Every candidate needs at least 3 proposals");
    }
    await repository.setStatus(id, "PUBLISHED", trx);
  });
}

export function cancel(id: number) {
  return withLockedElection(id, async (election, trx) => {
    const phase = getPhase(election);
    if (phase === "CANCELLED" || phase === "CLOSED") {
      throw new ConflictError(`Election cannot be cancelled in phase ${phase}`);
    }
    await repository.setStatus(id, "CANCELLED", trx);
  });
}
