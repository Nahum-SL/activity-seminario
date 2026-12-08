import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
// ATOMIC COMPONENTS
import { Button } from "@/shared/components/ui/Button";
import { Modal } from "@/shared/components/ui/dialog/Modal";
import { FormField } from "@/shared/components/ui/form/FormField";
// LIBS
import { ApiError, getErrorMessage } from "@/shared/lib/api-error";
// STYLES
import { INPUT_CLASS } from "@/shared/lib/styles";
// HOOKS
import { useSaveEmployee } from "../hooks/use-employee-mutation";
import {
  employeeSchema,
  type EmployeeInput,
  type EmployeeValues,
} from "../schemas/employee.schema";
// TYPES
import type { Employee } from "../types";

export function EmployeeModal({
  employee,
  onClose,
}: {
  employee?: Employee;
  onClose: () => void;
}) {
  // Instance the save employee mutation hook
  const save = useSaveEmployee();

  // Initialize the form with react-hook-form and zod validation
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EmployeeInput, unknown, EmployeeValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues: employee ?? {
      dni: "",
      firstName: "",
      lastName: "",
      birthDate: "",
    },
  });

  // Handle form submission
  const onSubmit = handleSubmit((input) =>
    save.mutate(
      { id: employee?.id, input },
      {
        onSuccess: () => {
          toast.success("Empleado guardado");
          onClose();
        },
        onError: (error) => {
          // On save, the only possible conflict is a duplicated DNI.
          if (error instanceof ApiError && error.status === 409) {
            setError("dni", { message: "El DNI ya está registrado" });
          } else {
            toast.error(getErrorMessage(error));
          }
        },
      },
    ),
  );

  return (
    <Modal
      title={employee ? "Editar empleado" : "Nuevo empleado"}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <FormField label="DNI" error={errors.dni?.message}>
          <input
            {...register("dni")}
            inputMode="numeric"
            maxLength={8}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField label="Nombres" error={errors.firstName?.message}>
          <input {...register("firstName")} className={INPUT_CLASS} />
        </FormField>
        <FormField label="Apellidos" error={errors.lastName?.message}>
          <input {...register("lastName")} className={INPUT_CLASS} />
        </FormField>
        <FormField label="Género" error={errors.gender?.message}>
          <select {...register("gender")} className={INPUT_CLASS}>
            <option value="">Selecciona...</option>
            <option value="F">Femenino</option>
            <option value="M">Masculino</option>
          </select>
        </FormField>
        <FormField
          label="Fecha de nacimiento"
          error={errors.birthDate?.message}
        >
          <input
            type="date"
            {...register("birthDate")}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField
          label="Tipo de contrato"
          error={errors.contractType?.message}
        >
          <select {...register("contractType")} className={INPUT_CLASS}>
            <option value="">Selecciona...</option>
            <option value="DIRECT">Directo</option>
            <option value="THIRD_PARTY">Tercero</option>
          </select>
        </FormField>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={save.isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
