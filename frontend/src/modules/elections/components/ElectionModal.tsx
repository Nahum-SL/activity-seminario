import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
// ATOMIC COMPONENTS
import { Button } from "@/shared/components/ui/Button";
import { Modal } from "@/shared/components/ui/dialog/Modal";
import { FormField } from "@/shared/components/ui/form/FormField";
// LIB
import { getErrorMessage } from "@/shared/lib/api-error";
import { INPUT_CLASS } from "@/shared/lib/styles";
// HOOKS
import { useSaveElection } from "../hooks/use-election-mutations";
// SCHEMA
import {
  electionSchema,
  type ElectionInput,
  type ElectionValues,
} from "../schemas/election.schema";
// TYPES
import type { Election } from "../types";

// The EMPTY constant defines the default values for a new election form. 
// It is used to initialize the form when creating a new election, 
// ensuring that all required fields are present and have default values.
const EMPTY: ElectionInput = {
  title: "",
  objective: "",
  votingDate: "",
  startTime: "08:00",
  endTime: "17:00",
  periodStart: "",
  periodEnd: "",
};

// The FIELDS constant defines the input fields for the election form, including their names, labels, and types. This array is used to dynamically render the form fields in the ElectionModal component.
const FIELDS = [
  { name: "votingDate", label: "Fecha de votación", type: "date" },
  { name: "startTime", label: "Hora de inicio", type: "time" },
  { name: "endTime", label: "Hora de fin", type: "time" },
  { name: "periodStart", label: "Inicio del periodo", type: "date" },
  { name: "periodEnd", label: "Fin del periodo", type: "date" },
] as const;

export function ElectionModal({
  election,
  onClose,
}: {
  election?: Election;
  onClose: () => void;
}) {
  const save = useSaveElection();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ElectionInput, unknown, ElectionValues>({
    resolver: zodResolver(electionSchema),
    defaultValues: election ?? EMPTY,
  });

  const onSubmit = handleSubmit((input) =>
    save.mutate(
      { id: election?.id, input },
      {
        onSuccess: () => {
          toast.success("Elección guardada");
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    ),
  );

  return (
    <Modal
      title={election ? "Editar elección" : "Nueva elección"}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <FormField label="Título" error={errors.title?.message}>
          <input {...register("title")} className={INPUT_CLASS} />
        </FormField>
        <FormField label="Objetivo" error={errors.objective?.message}>
          <textarea
            {...register("objective")}
            rows={3}
            className={INPUT_CLASS}
          />
        </FormField>
        {FIELDS.map(({ name, label, type }) => (
          <FormField key={name} label={label} error={errors[name]?.message}>
            <input type={type} {...register(name)} className={INPUT_CLASS} />
          </FormField>
        ))}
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
