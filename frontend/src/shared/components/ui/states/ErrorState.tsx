import { getErrorMessage } from '@/shared/lib/api-error';
import { Button } from '../Button';

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="space-y-3 py-8 text-center">
      <p className="text-red-700">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  );
}