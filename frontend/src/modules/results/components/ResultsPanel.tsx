// ATOMIC COMPONETS
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";
// LIB
import { cn } from "@/shared/lib/utils";
// HOOKS
import { useResults } from "../hooks/use-results-query";

export function ResultsPanel({ electionId }: { electionId: number }) {
  // Fetch the results of the election using the custom hook
  const results = useResults(electionId);

  // LOADING
  if (results.isPending) return <LoadingState />;

  if (results.isError) {
    return (
      <ErrorState error={results.error} onRetry={() => results.refetch()} />
    );
  }

  // At this point, we have the results data available
  const {
    candidates,
    totalVotes,
    registeredEmployees,
    turnoutPercentage,
    winnerIds,
  } = results.data;
  
  const isTie = winnerIds.length > 1;

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">
        {totalVotes} de {registeredEmployees} votos ({turnoutPercentage}% de
        participación)
      </p>

      {totalVotes === 0 && (
        <p className="text-sm text-slate-500">Nadie votó en esta elección.</p>
      )}
      {isTie && (
        <p className="text-sm font-medium text-amber-700">
          Empate entre los ganadores.
        </p>
      )}

      <ul className="space-y-3">
        {candidates.map((candidate) => {
          const isWinner = winnerIds.includes(candidate.id);
          return (
            <li key={candidate.id} className="space-y-1">
              <div className="flex justify-between gap-2 text-sm">
                <span className={cn(isWinner && "font-semibold")}>
                  {candidate.name}
                  {isWinner && !isTie && " 🏆"}
                </span>
                <span>
                  {candidate.votes} votos ({candidate.percentage}%)
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-slate-200"
                aria-hidden="true"
              >
                <div
                  className={cn(
                    "h-full",
                    isWinner ? "bg-indigo-600" : "bg-slate-400",
                  )}
                  style={{ width: `${candidate.percentage}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
