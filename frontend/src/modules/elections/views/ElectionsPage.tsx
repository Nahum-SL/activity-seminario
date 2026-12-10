import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/Button";
import { ConfirmDialog } from "@/shared/components/ui/dialog/ConfirmDialog";
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";
import { ApiError, getErrorMessage } from "@/shared/lib/api-error";
import { ElectionCard } from "../components/ElectionCard";
import { ElectionModal } from "../components/ElectionModal";
import { useElectionAction } from "../hooks/use-election-mutations";
import { useElections } from "../hooks/use-election-queries";
import type { Election, ElectionAction } from "../types";

const ACTIONS = {
  publish: {
    title: "Publicar elección",
    message:
      "¿Está seguro? Después no podrá editarla ni cambiar sus candidatos.",
    success: "Elección publicada",
    conflict:
      "No se pudo publicar: se requieren de 2 a 5 candidatos con 3 propuestas cada uno.",
  },
  cancel: {
    title: "Anular elección",
    message:
      "¿Está seguro que desea anular esta elección? No se puede deshacer.",
    success: "Elección anulada",
    conflict: "La elección ya no se puede anular.",
  },
};

export function ElectionsPage() {
  const elections = useElections();
  const runAction = useElectionAction();
  const [editing, setEditing] = useState<Election | "new" | null>(null);
  const [pending, setPending] = useState<{
    id: number;
    action: ElectionAction;
  } | null>(null);

  const confirmAction = ({
    id,
    action,
  }: {
    id: number;
    action: ElectionAction;
  }) =>
    runAction.mutate(
      { id, action },
      {
        onSuccess: () => toast.success(ACTIONS[action].success),
        onError: (error) =>
          toast.error(
            error instanceof ApiError && error.status === 409
              ? ACTIONS[action].conflict
              : getErrorMessage(error),
          ),
        onSettled: () => setPending(null),
      },
    );

  if (elections.isPending) return <LoadingState />;
  if (elections.isError) {
    return (
      <ErrorState error={elections.error} onRetry={() => elections.refetch()} />
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Elecciones</h1>
        <Button onClick={() => setEditing("new")}>Nueva elección</Button>
      </div>
      <p>Gestion de los comitees de elecciones, permite <b>Listar, Editar, Publicar y Anular</b> una eleccion para el sufragio</p>

      {elections.data.length === 0 && (
        <p className="text-slate-500">Aún no hay elecciones.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {elections.data.map((election) => (
          <ElectionCard
            key={election.id}
            election={election}
            onEdit={() => setEditing(election)}
            onAction={(action) => setPending({ id: election.id, action })}
          />
        ))}
      </div>

      {editing && (
        <ElectionModal
          election={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {pending && (
        <ConfirmDialog
          title={ACTIONS[pending.action].title}
          message={ACTIONS[pending.action].message}
          isPending={runAction.isPending}
          onConfirm={() => confirmAction(pending)}
          onClose={() => setPending(null)}
        />
      )}
    </section>
  );
}
