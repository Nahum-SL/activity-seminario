import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/lib/api-client';
// ATOMIC COMPONENTS
import { ErrorState } from '@/shared/components/ui/states/ErrorState';
import { LoadingState } from '@/shared/components/ui/states/LoadingState';

export function HomePage() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => apiClient<{ status: string }>('/health', { signal }),
  });

  if (health.isPending) return <LoadingState />;
  if (health.isError) return <ErrorState error={health.error} onRetry={() => health.refetch()} />;

  return <p>API: {health.data.status}</p>;
}