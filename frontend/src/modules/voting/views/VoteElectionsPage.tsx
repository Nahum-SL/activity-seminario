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
      <p>Pagina donde el empleado puede registrar su <b>voto</b> hacia un candidato, en una eleccion <b>disponible</b></p>
      
      {open.length === 0 && (
        <p className="text-slate-500">No hay elecciones abiertas ahora.</p>
      )}

      {open.length !== 0 && (
        <h3 className="font-semibold text-cyan-800">Elecciones disponibles</h3>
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
