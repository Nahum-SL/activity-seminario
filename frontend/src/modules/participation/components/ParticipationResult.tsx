// LIB
import { formatDate } from '@/shared/lib/format';
import { cn } from '@/shared/lib/utils';
// TYPES
import type { ParticipationReport } from '../types';

export function ParticipationResult({ report }: { report: ParticipationReport }) {
  const { employee, participations } = report;
  const votedCount = participations.filter(({ vote }) => vote !== null).length;

  return (
    <section
      aria-live="polite"
      className="space-y-4 rounded-lg border border-slate-200 bg-white p-4"
    >
      <header>
        <h2 className="text-lg font-semibold">
          {employee.firstName} {employee.lastName}
        </h2>
        <p className="font-mono text-sm text-slate-600">DNI {employee.dni}</p>
        <p className="text-sm">
          Votó en {votedCount} de {participations.length} elecciones iniciadas
        </p>
      </header>

      {participations.length === 0 && (
        <p className="text-sm text-slate-500">Aún no hay elecciones iniciadas.</p>
      )}

      <ul className="space-y-3">
        {participations.map(({ election, vote }) => (
          <li
            key={election.id}
            className={cn(
              'space-y-1 rounded-md border p-3 text-sm',
              vote ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50',
            )}
          >
            <p className="font-medium">
              {election.title}{' '}
              <span className="font-normal text-slate-600">
                ({formatDate(election.votingDate)},{' '}
                {election.phase === 'OPEN' ? 'abierta' : 'cerrada'})
              </span>
            </p>
            {vote ? (
              <p>
                Votó por <strong>{vote.candidateName}</strong>
                <span className="italic text-slate-600"> “{vote.candidateSlogan}”</span>
                <span className="block text-xs text-slate-500">
                  {formatDate(vote.votedAt)} {vote.votedAt.slice(11, 16)}
                </span>
              </p>
            ) : (
              <p>{election.phase === 'OPEN' ? 'Aún no ha votado.' : 'No votó.'}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}