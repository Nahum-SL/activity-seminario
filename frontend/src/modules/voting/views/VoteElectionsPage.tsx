// REACT ROUTER
import { Link } from "react-router";
// HOOKS
// --- ELECTIONS
import { useElections } from "@/modules/elections";
// ATOMIC COMPONENTS
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";

export function VoteElectionsPage() {
  const elections = useElections();

  // LOADING
  if (elections.isPending) return <LoadingState />;
  // ERROR
  if (elections.isError) {
    return (
      <ErrorState error={elections.error} onRetry={() => elections.refetch()} />
    );
  }

  const open = elections.data.filter(({ phase }) => phase === "OPEN");

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">Votación</h1>
      {open.length === 0 && (
        <p className="text-slate-500">No hay elecciones abiertas ahora.</p>
      )}
      <ul className="space-y-2">
        {open.map((election) => (
          <li key={election.id}>
            <Link
              to={`/vote/${election.id}`}
              className="block rounded-lg border border-slate-200 bg-white p-4 hover:bg-slate-100"
            >
              <strong>{election.title}</strong>
              <span className="block text-sm text-slate-600">
                {election.objective}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
