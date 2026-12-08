import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
// ATOMIC COMPONENTS
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/Button";
import { Modal } from "@/shared/components/ui/dialog/Modal";
import { FormField } from "@/shared/components/ui/form/FormField";
// HANDLER ERRORS
import { ApiError, getErrorMessage } from "@/shared/lib/api-error";
// LIB
import { INPUT_CLASS } from "@/shared/lib/styles";
// HOOKS
import { useSaveCandidate } from "../hooks/use-candidate-mutations";
// SCHEMA
import {
  candidateFormSchema,
  MAX_PROPOSALS,
  MIN_PROPOSALS,
  type CandidateFormValues,
} from "../schemas/candidates.schema";
// TYPES
import type { Candidate } from "../types";

interface CandidateModalProps {
  electionId: number;
  candidate?: Candidate;
  onClose: () => void;
}

/**
 * Creates an array of empty proposal objects to initialize the form with the minimum required proposals.
 * @returns
 */
const emptyProposals = () =>
  Array.from({ length: MIN_PROPOSALS }, () => ({ text: "" }));

export function CandidateModal({
  electionId,
  candidate,
  onClose,
}: CandidateModalProps) {
  const save = useSaveCandidate();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CandidateFormValues>({
    resolver: zodResolver(candidateFormSchema),
    defaultValues: candidate
      ? {
          name: candidate.name,
          slogan: candidate.slogan,
          proposals: candidate.proposals.map((text) => ({ text })),
        }
      : { name: "", slogan: "", proposals: emptyProposals() },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "proposals",
  });

  // Form submission handler that saves the candidate data.
  const onSubmit = handleSubmit(({ name, slogan, proposals }) =>
    save.mutate(
      {
        electionId,
        candidateId: candidate?.id,
        input: { name, slogan, proposals: proposals.map((p) => p.text) },
      },
      {
        // HTTP 201
        onSuccess: () => {
          toast.success("Candidato guardado");
          onClose();
        },
        // HTTP 4xx
        onError: (error) => {
          // 409 here is either a duplicated slogan, the limit, or a non-draft election.
          if (error instanceof ApiError && error.status === 409) {
            setError("slogan", {
              message: "El eslogan ya existe, o la elección no es editable",
            });
          } else {
            toast.error(getErrorMessage(error));
          }
        },
      },
    ),
  );

  return (
    <Modal
      title={candidate ? "Editar candidato" : "Nuevo candidato"}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <FormField label="Nombre del equipo" error={errors.name?.message}>
          <input {...register("name")} className={INPUT_CLASS} />
        </FormField>
        <FormField label="Eslogan" error={errors.slogan?.message}>
          <input {...register("slogan")} className={INPUT_CLASS} />
        </FormField>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">
            Propuestas (mínimo {MIN_PROPOSALS})
          </legend>
          {fields.map((field, index) => (
            <div key={field.id}>
              <div className="flex gap-2">
                <input
                  {...register(`proposals.${index}.text`)}
                  aria-label={`Propuesta ${index + 1}`}
                  className={INPUT_CLASS}
                />
                {fields.length > MIN_PROPOSALS && (
                  <Button
                    variant="secondary"
                    aria-label={`Quitar propuesta ${index + 1}`}
                    onClick={() => remove(index)}
                  >
                    <Trash2 size={16} />
                  </Button>
                )}
              </div>
              {errors.proposals?.[index]?.text && (
                <p role="alert" className="mt-1 text-sm text-red-700">
                  {errors.proposals[index].text.message}
                </p>
              )}
            </div>
          ))}
          {errors.proposals?.root && (
            <p role="alert" className="text-sm text-red-700">
              {errors.proposals.root.message}
            </p>
          )}
          {fields.length < MAX_PROPOSALS && (
            <Button variant="secondary" onClick={() => append({ text: "" })}>
              Agregar propuesta
            </Button>
          )}
        </fieldset>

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
