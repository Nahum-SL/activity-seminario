export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const MESSAGES: Record<number, string> = {
  400: 'Revisa los datos ingresados.',
  404: 'No se encontró el recurso.',
  409: 'La operación no está permitida en el estado actual.',
};

// Backend messages are in English; the UI shows Spanish.
export const getErrorMessage = (error: unknown): string =>
  (error instanceof ApiError && MESSAGES[error.status]) || 'Ocurrió un error. Intenta nuevamente.';