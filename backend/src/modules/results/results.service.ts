// HANDLER ERRORS
import { ConflictError } from '../../shared/errors/AppError.js';
// REPOSITORIES
import * as repository from './results.repository.js';
// --- ELECTIONS SERVICE
import * as electionsService from '../elections/elections.service.js';
// TYPES
import type { ElectionResults } from './results.types.js';

const toPercentage = (part: number, total: number): number =>
  total === 0 ? 0 : Math.round((part / total) * 10_000) / 100;

export async function getByElection(electionId: number): Promise<ElectionResults> {
  const { id, title, periodStart, periodEnd, phase } = await electionsService.getById(electionId);
  if (phase !== 'CLOSED') throw new ConflictError('Results are not available yet');

  const [tallies, registeredEmployees] = await Promise.all([
    repository.tallyByElection(electionId),
    repository.countEmployees(),
  ]);

  const totalVotes = tallies.reduce((sum, { votes }) => sum + votes, 0);
  const maxVotes = Math.max(0, ...tallies.map(({ votes }) => votes));

  return {
    election: { id, title, periodStart, periodEnd },
    totalVotes,
    registeredEmployees,
    turnoutPercentage: toPercentage(totalVotes, registeredEmployees),
    candidates: tallies.map((tally) => ({
      ...tally,
      percentage: toPercentage(tally.votes, totalVotes),
    })),
    // No votes means no winner, not an all-way tie.
    winnerIds:
      maxVotes === 0 ? [] : tallies.filter(({ votes }) => votes === maxVotes).map((t) => t.id),
  };
}