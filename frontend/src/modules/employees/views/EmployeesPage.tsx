import { useState } from "react";
import { toast } from "sonner";
// ATOMIC COMPONENTS
import { Button } from "@/shared/components/ui/Button";
import { ErrorState } from "@/shared/components/ui/states/ErrorState";
import { LoadingState } from "@/shared/components/ui/states/LoadingState";
import { ConfirmDialog } from "@/shared/components/ui/dialog/ConfirmDialog";
// HOOKS
import { useEmployees } from "../hooks/use-employee-queries";
import { useDeleteEmployee } from "../hooks/use-employee-mutation";
// --- SHARED HOOKS
import { useDebounce } from "@/shared/hooks/useDebounce";
// LIB
import { INPUT_CLASS } from "@/shared/lib/styles";
import { ApiError, getErrorMessage } from "@/shared/lib/api-error";
// COMPONTENTS
import { EmployeeModal } from "../components/EmployeeModal";
import { EmployeeTable } from "../components/EmployeeTable";
// TYPES
import type { Employee } from "../types";

const PAGE_SIZE = 10;

export function EmployeesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Employee | "new" | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);

  const debouncedSearch = useDebounce(search.trim());
  const employees = useEmployees({
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch,
  });
  const remove = useDeleteEmployee();

  const totalPages = Math.max(
    1,
    Math.ceil((employees.data?.total ?? 0) / PAGE_SIZE),
  );

  const confirmDelete = (employee: Employee) =>
    remove.mutate(employee.id, {
      onSuccess: () => {
        toast.success("Empleado eliminado");
        // Do not stay on a page that no longer has rows.
        if (employees.data?.data.length === 1 && page > 1) setPage(page - 1);
      },
      onError: (error) =>
        toast.error(
          error instanceof ApiError && error.status === 409
            ? "No se puede eliminar: el empleado ya tiene votos."
            : getErrorMessage(error),
        ),
      onSettled: () => setDeleting(null),
    });

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Empleados</h1>
        <Button onClick={() => setEditing("new")}>Nuevo empleado</Button>
      </div>
      <p>CRUD para la gestion de los empleados</p>


      <input
        type="search"
        aria-label="Buscar empleados"
        placeholder="Buscar por DNI, nombres o apellidos"
        maxLength={120}
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
        className={INPUT_CLASS}
      />

      {employees.isPending ? (
        <LoadingState />
      ) : employees.isError ? (
        <ErrorState
          error={employees.error}
          onRetry={() => employees.refetch()}
        />
      ) : employees.data.data.length === 0 ? (
        <p className="py-8 text-center text-slate-500">
          No se encontraron empleados.
        </p>
      ) : (
        <EmployeeTable
          employees={employees.data.data}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      <div className="flex items-center justify-end gap-3 text-sm">
        <Button
          variant="secondary"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Anterior
        </Button>
        <span>
          Página {page} de {totalPages}
        </span>
        <Button
          variant="secondary"
          disabled={page >= totalPages}
          onClick={() => setPage(page + 1)}
        >
          Siguiente
        </Button>
      </div>

      {editing && (
        <EmployeeModal
          employee={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Eliminar empleado"
          message={`¿Está seguro que desea eliminar a ${deleting.firstName} ${deleting.lastName}?`}
          isPending={remove.isPending}
          onConfirm={() => confirmDelete(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </section>
  );
}
