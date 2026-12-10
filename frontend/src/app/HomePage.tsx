// REACT
import { Link } from "react-router";
// MODULES
import { useElections } from "@/modules/elections";
import { useEmployees } from "@/modules/employees";
import { ResultsPanel } from "@/modules/results";
// ATOMIC COMPONENTS
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";
// LIB
import { formatDate } from "@/shared/lib/format";

// The number of latest closed elections to show in the "Últimos resultados" section.
const LATEST_CLOSED = 3;

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-sm text-slate-600">{label}</p>
    </div>
  );
}

/**
 * HomePage component that displays statistics and information about elections and employees.
 * @returns 
 */
export function HomePage() {
  const elections = useElections();
  // One row is enough: only the `total` field is used.
  const employees = useEmployees({ page: 1, pageSize: 1, search: "" });

  // LOADING
  if (elections.isPending) return <LoadingState />;
  if (elections.isError) {
    return (
      <ErrorState error={elections.error} onRetry={() => elections.refetch()} />
    );
  }

  const countByPhase = (phase: string) =>
    elections.data.filter((election) => election.phase === phase).length;

  const open = elections.data.filter(({ phase }) => phase === "OPEN");

  // The API returns elections newest first.
  const closed = elections.data
    .filter(({ phase }) => phase === "CLOSED")
    .slice(0, LATEST_CLOSED);

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Empleados" value={employees.data?.total ?? "—"} />
        <StatCard label="Elecciones abiertas" value={countByPhase("OPEN")} />
        <StatCard label="Programadas" value={countByPhase("SCHEDULED")} />
        <StatCard label="Cerradas" value={countByPhase("CLOSED")} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-green-600">Votaciones abiertas</h2>
        {open.length === 0 && (
          <p className="text-slate-500">No hay elecciones abiertas ahora.</p>
        )}
        <ul className="space-y-2">
          {open.map((election) => (
            <li
              key={election.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-4"
            >
              <div>
                <strong>{election.title}</strong>
                <p className="text-sm text-slate-600">
                  Hasta las {election.endTime} del{" "}
                  {formatDate(election.votingDate)}
                </p>
              </div>
              <Link
                to={`/vote/${election.id}`}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Votar
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-orange-500">Últimos resultados</h2>
        {closed.length === 0 && (
          <p className="text-slate-500">Aún no hay elecciones cerradas.</p>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {closed.map((election) => (
            <article
              key={election.id}
              className="space-y-3 rounded-lg border border-slate-200 bg-white p-4"
            >
              <header>
                <h3 className="font-semibold">{election.title}</h3>
                <p className="text-xs text-slate-500">
                  Votación del {formatDate(election.votingDate)}
                </p>
              </header>
              <ResultsPanel electionId={election.id} />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
