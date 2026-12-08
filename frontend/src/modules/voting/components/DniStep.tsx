// MESSAGE
import { toast } from 'sonner';
// ZOD
import { zodResolver } from '@hookform/resolvers/zod';
// REACT-HOOK-FORM
import { useForm } from 'react-hook-form';
// ATOMIC COMPONENTS
import { Button } from '@/shared/components/ui/Button';
import { FormField } from '@/shared/components/ui/form/FormField';
// HANDLE API ERRORS
import { ApiError, getErrorMessage } from '@/shared/lib/api-error';
// LIB
import { INPUT_CLASS } from '@/shared/lib/styles';
// HOOKS
import { useCheckEligibility } from '../hooks/use-voting-mutations';
// TYPES
import { dniSchema, type DniForm } from '../schemas/voting.schema';

export function DniStep({
  electionId,
  onEligible,
}: {
  electionId: number;
  onEligible: (dni: string) => void;
}) {
  const check = useCheckEligibility();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DniForm>({ resolver: zodResolver(dniSchema), defaultValues: { dni: '' } });

  const onSubmit = handleSubmit(({ dni }) =>
    check.mutate(
      { dni, electionId },
      {
        onSuccess: () => onEligible(dni),
        // HTTP 4xx
        onError: (error) => {
          if (error instanceof ApiError && error.status === 404) {
            setError('dni', { message: 'DNI no registrado' });
          } else if (error instanceof ApiError && error.status === 409) {
            setError('dni', { message: 'No puedes votar: ya votaste o la votación no está abierta' });
          } else {
            toast.error(getErrorMessage(error));
          }
        },
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto max-w-sm space-y-4">
      <FormField label="Ingresa tu DNI" error={errors.dni?.message}>
        <input
          {...register('dni')}
          inputMode="numeric"
          maxLength={8}
          autoComplete="off"
          autoFocus
          className={INPUT_CLASS}
        />
      </FormField>
      <Button type="submit" className="w-full" disabled={check.isPending}>
        Continuar
      </Button>
    </form>
  );
}