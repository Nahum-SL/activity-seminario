import type { Knex } from 'knex';
import db from '../../database/knex.js';
// HANDLER ERRORS
import { ConflictError, NotFoundError } from '../../shared/errors/AppError.js';
import { withConflictHandling } from '../../shared/utils/withConflictHandling.js';
// REPOSITORIES
import * as repository from './candidates.repository.js';
// --- ELECTIONS REPOSITORY
import * as electionsRepository from '../elections/elections.repository.js';
// TYPES
import type { Candidate, CandidateInput } from './candidates.types.js';
// CONSTANTS
const MAX_CANDIDATES = 5;
const DUPLICATE_SLOGAN = 'Slogan is already used in this election';

// Locks the election: serializes writes and blocks a concurrent publish.
function withDraftElection<T>(
  electionId: number,
  action: (trx: Knex.Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (trx) => {
    const election = await electionsRepository.findByIdForUpdate(electionId, trx);
    if (!election) throw new NotFoundError('Election not found');
    if (election.status !== 'DRAFT') throw new ConflictError('Election is not editable');
    return action(trx);
  });
}
// Asserts that a candidate exists in the election, throws NotFoundError if not.
async function assertExists(electionId: number, candidateId: number, trx: Knex.Transaction) {
  if (!(await repository.exists(electionId, candidateId, trx))) {
    throw new NotFoundError('Candidate not found');
  }
}

export async function list(electionId: number): Promise<Candidate[]> {
  if (!(await electionsRepository.findById(electionId))) {
    throw new NotFoundError('Election not found');
  }
  return repository.findByElection(electionId);
}
/**
 * Creates a candidate and its proposals in a single transaction. 
 * Throws ConflictError if the election is not editable or if the slogan is already used in the election.
 * @param electionId 
 * @param input 
 * @returns 
 */
export async function create(electionId: number, input: CandidateInput): Promise<Candidate> {
  const id = await withDraftElection(electionId, async (trx) => {
    if ((await repository.countByElection(electionId, trx)) >= MAX_CANDIDATES) {
      throw new ConflictError('Candidate limit reached');
    }
    const candidateId = await withConflictHandling(
      () => repository.insert(electionId, input, trx),
      DUPLICATE_SLOGAN,
    );
    await repository.replaceProposals(candidateId, input.proposals, trx);
    return candidateId;
  });
  return { id, ...input };
}

/**
 * Updates a candidate and its proposals in a single transaction.
 * Throws ConflictError if the election is not editable or if the slogan is already used 
 * in the election.
 * @param electionId 
 * @param candidateId 
 * @param input 
 * @returns 
 */
export async function update(
  electionId: number,
  candidateId: number,
  input: CandidateInput,
): Promise<Candidate> {
  await withDraftElection(electionId, async (trx) => {
    await assertExists(electionId, candidateId, trx);
    await withConflictHandling(
      () => repository.update(candidateId, input, trx),
      DUPLICATE_SLOGAN,
    );
    await repository.replaceProposals(candidateId, input.proposals, trx);
  });
  return { id: candidateId, ...input };
}
/**
 * Removes a candidate from the election.
 * @param electionId 
 * @param candidateId 
 */
export async function remove(electionId: number, candidateId: number): Promise<void> {
  await withDraftElection(electionId, async (trx) => {
    await assertExists(electionId, candidateId, trx);
    await repository.remove(candidateId, trx);
  });
}