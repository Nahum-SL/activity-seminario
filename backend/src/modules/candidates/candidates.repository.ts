import type { Knex } from 'knex';
import db from '../../database/knex.js';
// TYPES
import type { Candidate, CandidateInput } from './candidates.types.js';

type CandidateRow = Omit<Candidate, 'proposals'>;

export async function findByElection(electionId: number): Promise<Candidate[]> {
  const candidates: CandidateRow[] = await db('candidates')
    .where({ election_id: electionId })
    .select('id', 'name', 'slogan')
    .orderBy('id');

  // Two queries instead of one per candidate (avoids N+1).
  const proposals: { candidate_id: number; description: string }[] = await db('proposals')
    .whereIn('candidate_id', candidates.map(({ id }) => id))
    .select('candidate_id', 'description')
    .orderBy('id');

  return candidates.map((candidate) => ({
    ...candidate,
    proposals: proposals
      .filter((p) => p.candidate_id === candidate.id)
      .map((p) => p.description),
  }));
}

export async function countByElection(electionId: number, trx: Knex.Transaction): Promise<number> {
  const rows = await trx('candidates').where({ election_id: electionId }).select('id');
  return rows.length;
}

export async function exists(
  electionId: number,
  candidateId: number,
  trx: Knex.Transaction,
): Promise<boolean> {
  const row = await trx('candidates')
    .where({ id: candidateId, election_id: electionId })
    .first('id');
  return row !== undefined;
}

export async function insert(
  electionId: number,
  { name, slogan }: CandidateInput,
  trx: Knex.Transaction,
): Promise<number> {
  const [id] = await trx('candidates').insert({ election_id: electionId, name, slogan });

  if (id === undefined) {
    throw new Error('Failed to insert candidate');
  }
  return id;
}

export async function update(
  candidateId: number,
  { name, slogan }: CandidateInput,
  trx: Knex.Transaction,
) {
  await trx('candidates').where({ id: candidateId }).update({ name, slogan });
}

export async function replaceProposals(
  candidateId: number,
  proposals: string[],
  trx: Knex.Transaction,
) {
  await trx('proposals').where({ candidate_id: candidateId }).del();
  await trx('proposals').insert(
    proposals.map((description) => ({ candidate_id: candidateId, description })),
  );
}

export async function remove(candidateId: number, trx: Knex.Transaction) {
  // Proposals are removed by ON DELETE CASCADE.
  await trx('candidates').where({ id: candidateId }).del();
}