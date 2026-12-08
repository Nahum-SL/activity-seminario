// REACT
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
// MESSAGE
import { toast } from 'sonner';
// HOOKS & TYPES CANDIDATES
import { useCandidates, type Candidate } from '@/modules/candidates';
// HOOKS ELECTIONS
import { useElection } from '@/modules/elections';
// ATOMIC COMPONENTS
import { Button } from '@/shared/components/ui/Button';
import { ConfirmDialog } from '@/shared/components/ui/dialog/ConfirmDialog';
import { ErrorState } from '@/shared/components/ui/states/ErrorState';
import { LoadingState } from '@/shared/components/ui/states/LoadingState';
// HANDLER API ERRORS
import { ApiError, getErrorMessage } from '@/shared/lib/api-error';
// COMPONENTS
import { CandidateChoice } from '../components/CandidateChoice';
import { DniStep } from '../components/DniStep';
// HOOKS
import { useCastVote } from '../hooks/use-voting-mutations';

// The voting process is divided into steps, which are represented by the `Step` type. 
// Each step corresponds to a different stage in the voting process, 
// such as identifying the voter, selecting a candidate, confirming the vote, 
// and completing the process.
type Step =
  | { kind: 'identify' }
  | { kind: 'select'; dni: string }
  | { kind: 'confirm'; dni: string; candidate: Candidate }
  | { kind: 'done' };

// The `RESET_AFTER_MS` constant defines the duration (in milliseconds) 
// after which the voting process will reset to the initial step.
const RESET_AFTER_MS = 5_000;

export function VotingPage() {
  const electionId = Number(useParams().electionId);
  const isValidId = Number.isInteger(electionId) && electionId > 0;

  const election = useElection(electionId);
  const candidates = useCandidates(electionId);
  const cast = useCastVote();
  const [step, setStep] = useState<Step>({ kind: 'identify' });

  // The computer may be shared: return to the DNI screen after a successful vote.
  useEffect(() => {
    if (step.kind !== 'done') return;
    const timer = setTimeout(() => setStep({ kind: 'identify' }), RESET_AFTER_MS);
    return () => clearTimeout(timer);
  }, [step.kind]);

  if (!isValidId) return <p>Elección no válida.</p>;
  if (election.isPending || candidates.isPending) return <LoadingState />;
  if (election.isError || candidates.isError) {
    return (
      <ErrorState
        error={election.error ?? candidates.error}
        onRetry={() => {
          void election.refetch();
          void candidates.refetch();
        }}
      />
    );
  }

  // Informative only: the backend re-validates on every request.
  if (election.data.phase !== 'OPEN') {
    return (
      <section className="space-y-3">
        <p>Esta elección no está abierta para votar.</p>
        <Link to="/vote" className="text-indigo-600">
          ← Volver
        </Link>
      </section>
    );
  }

  const confirmVote = (dni: string, candidate: Candidate) =>
    cast.mutate(
      { dni, electionId, candidateId: candidate.id },
      {
        onSuccess: () => setStep({ kind: 'done' }),
        onError: (error) => {
          if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
            toast.error('No se pudo registrar el voto: ya votaste o la votación cerró.');
            setStep({ kind: 'identify' });
          } else {
            // Network failure: the vote may or may not be saved. Retrying is safe,
            // because the server rejects a second vote with 409.
            toast.error(getErrorMessage(error));
            setStep({ kind: 'select', dni });
          }
        },
      },
    );

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">{election.data.title}</h1>

      {step.kind === 'identify' && (
        <DniStep electionId={electionId} onEligible={(dni) => setStep({ kind: 'select', dni })} />
      )}

      {(step.kind === 'select' || step.kind === 'confirm') && (
        <>
          <p className="text-sm text-slate-600">Elige a tu candidato.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {candidates.data.map((candidate) => (
              <CandidateChoice
                key={candidate.id}
                candidate={candidate}
                onSelect={() => setStep({ kind: 'confirm', dni: step.dni, candidate })}
              />
            ))}
          </div>
          <Button variant="secondary" onClick={() => setStep({ kind: 'identify' })}>
            Cancelar
          </Button>
        </>
      )}

      {step.kind === 'confirm' && (
        <ConfirmDialog
          title="Confirmar voto"
          message={`¿Está seguro que desea votar por ${step.candidate.name}? No podrá cambiarlo.`}
          isPending={cast.isPending}
          onConfirm={() => confirmVote(step.dni, step.candidate)}
          onClose={() => setStep({ kind: 'select', dni: step.dni })}
        />
      )}

      {step.kind === 'done' && (
        <div role="status" className="space-y-3 py-8 text-center">
          <p className="text-lg font-semibold text-green-700">Tu voto fue registrado.</p>
          <p className="text-sm text-slate-600">Esta pantalla se reiniciará sola.</p>
          <Button onClick={() => setStep({ kind: 'identify' })}>Finalizar</Button>
        </div>
      )}
    </section>
  );
}