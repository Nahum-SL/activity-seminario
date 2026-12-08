// REACT
import { Link } from "react-router";
// ATOMIC COMPONENTS
import { Button } from "@/shared/components/ui/Button";
// LIB
import { formatDate } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
// CONSTANTS
import { PHASES } from "../constants/phase";
// TYPES
import type { Election, ElectionAction } from "../types";

interface ElectionCardProps {
  election: Election;
  onEdit: () => void;
  onAction: (action: ElectionAction) => void;
}

export function ElectionCard({
  election,
  onEdit,
  onAction,
}: ElectionCardProps) {
  const { phase } = election;
  const isDraft = phase === "DRAFT";
  const canCancel = isDraft || phase === "SCHEDULED" || phase === "OPEN";

  return (
    <article className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
      <header className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">{election.title}</h2>
        <span
          className={cn(
            "rounded-full px-2 py-1 text-xs",
            PHASES[phase].className,
          )}
        >
          {PHASES[phase].label}
        </span>
      </header>
      <p className="text-sm text-slate-600">{election.objective}</p>
      <p className="text-sm">
        Votación: {formatDate(election.votingDate)}, {election.startTime} a{" "}
        {election.endTime}
      </p>
      <p className="text-sm">
        Periodo: {formatDate(election.periodStart)} al{" "}
        {formatDate(election.periodEnd)}
      </p>
      <p className="text-xs text-slate-500">
        Creada el {formatDate(election.createdAt)}
      </p>

      <div className="flex gap-2 pt-2">
        <Link
          to={`/elections/${election.id}/candidates`}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
        >
          Candidatos
        </Link>
        {isDraft && (
          <>
            <Button variant="secondary" onClick={onEdit}>
              Editar
            </Button>

            <Button onClick={() => onAction("publish")}>Publicar</Button>
          </>
        )}
        {canCancel && (
          <Button variant="danger" onClick={() => onAction("cancel")}>
            Anular
          </Button>
        )}
      </div>
    </article>
  );
}
