import { zodResolver } from '@hookform/resolvers/zod';
// REACT HOOK FORM
import { useForm } from 'react-hook-form';
// MESSAGE
import { toast } from 'sonner';
// ATOMIC COMPONENTS
import { Button } from '@/shared/components/ui/Button';
import { FormField } from '@/shared/components/ui/form/FormField';
// LIB
// --- HANDLER API ERROR
import { ApiError, getErrorMessage } from '@/shared/lib/api-error';
// --- CSS
import { INPUT_CLASS } from '@/shared/lib/styles';
// HOOKS
import { useParticipationLookup } from '../hooks/use-participation-lookup';
// SCHEMAS
import { lookupSchema, type LookupForm } from '../schemas/lookup.schema';
// TYPES
import type { ParticipationReport } from '../types';

export function DniLookupForm({
  onResult,
}: {
  onResult: (report: ParticipationReport | null) => void;
}) {
  const lookup = useParticipationLookup();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LookupForm>({ resolver: zodResolver(lookupSchema), defaultValues: { dni: '' } });

  const onSubmit = handleSubmit(({ dni }) => {
    // Never leave the previous employee's result on screen during a new search.
    onResult(null);
    lookup.mutate(dni, {
      onSuccess: (report) => onResult(report),
      onError: (error) => {
        if (error instanceof ApiError && error.status === 404) {
          setError('dni', { message: 'DNI no registrado' });
        } else {
          toast.error(getErrorMessage(error));
        }
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-sm space-y-3">
      <FormField label="DNI del empleado" error={errors.dni?.message}>
        <input
          {...register('dni')}
          inputMode="numeric"
          maxLength={8}
          autoComplete="off"
          className={INPUT_CLASS}
        />
      </FormField>
      <Button type="submit" disabled={lookup.isPending}>
        Consultar
      </Button>
    </form>
  );
}