import { Button } from "@/shared/components/ui/Button";
import type { Employee } from "../types";

interface EmployeeTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export function EmployeeTable({
  employees,
  onEdit,
  onDelete,
}: EmployeeTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-100">
          <tr>
            {["DNI", "Apellidos y nombres", "Contrato", "Acciones"].map(
              (heading) => (
                <th key={heading} scope="col" className="p-3">
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id} className="border-t border-slate-200">
              <td className="p-3 font-mono">{employee.dni}</td>
              <td className="p-3">
                {employee.lastName}, {employee.firstName}
              </td>
              <td className="p-3">
                {employee.contractType === "DIRECT" ? "Directo" : "Tercero"}
              </td>
              <td className="flex gap-2 p-3">
                <Button variant="secondary" onClick={() => onEdit(employee)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => onDelete(employee)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
