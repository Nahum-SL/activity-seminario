import { toast } from "sonner";
// REACT
import { useState } from "react";
import { Link, useParams } from "react-router";
// HOOKS
// --- CANDIDATES
import { useDeleteCandidate } from "../hooks/use-candidate-mutations";
import { useCandidates } from "../hooks/use-candidate-queries";
// --- ELECTIONS
import { useElection } from "@/modules/elections";
// ATOMIC COMPONENTS
import { Button } from "@/shared/components/ui/Button";
import { ConfirmDialog } from "@/shared/components/ui/dialog/ConfirmDialog";
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";
// HANDLER ERRORS
import { getErrorMessage } from "@/shared/lib/api-error";
// COMPONENTS
import { CandidateCard } from "../components/CandidateCard";
import { CandidateModal } from "../components/CandidateModal";
// TYPES
import { MAX_CANDIDATES, type Candidate } from "../types";

export function CandidatesPage() {
  const electionId = Number(useParams().electionId);
  const isValidId = Number.isInteger(electionId) && electionId > 0;

  // Hooks must run unconditionally; the id is validated before rendering content.
  const election = useElection(electionId);
  const candidates = useCandidates(electionId);
  const remove = useDeleteCandidate();
  const [editing, setEditing] = useState<Candidate | "new" | null>(null);
  const [deleting, setDeleting] = useState<Candidate | null>(null);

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

  // Determine if the election is editable (in DRAFT phase) and if the maximum number of candidates has been reached.
  const editable = election.data.phase === "DRAFT";
  const isFull = candidates.data.length >= MAX_CANDIDATES;

  const confirmDelete = (candidate: Candidate) =>
    remove.mutate(
      { electionId, candidateId: candidate.id },
      {
        onSuccess: () => toast.success("Candidato eliminado"),
        onError: (error) => toast.error(getErrorMessage(error)),
        onSettled: () => setDeleting(null),
      },
    );

  return (
    <section className="space-y-4">
      <Link to="/elections" className="text-sm text-indigo-600">
        ← Volver a elecciones
      </Link>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Candidatos: {election.data.title} ({candidates.data.length}/
          {MAX_CANDIDATES})
        </h1>
        {editable && (
          <Button
            disabled={isFull}
            tooltip="Se alcanzó el máximo de candidatos permitidos."
            onClick={() => setEditing("new")}
          >
            Nuevo candidato
          </Button>
        )}
      </div>

      {!editable && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          La elección ya no es un borrador: los candidatos no se pueden
          modificar.
        </p>
      )}
      {candidates.data.length === 0 && (
        <p className="text-slate-500">Aún no hay candidatos.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {candidates.data.map((candidate) => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            editable={editable}
            onEdit={() => setEditing(candidate)}
            onDelete={() => setDeleting(candidate)}
          />
        ))}
      </div>

      {editing && (
        <CandidateModal
          electionId={electionId}
          candidate={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Eliminar candidato"
          message={`¿Está seguro que desea eliminar a ${deleting.name}?`}
          isPending={remove.isPending}
          onConfirm={() => confirmDelete(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </section>
  );
}
