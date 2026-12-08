/**
 * Represents an error that occurs during an API request.
 * Contains the HTTP status code, an error message, and optional details.
 */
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

/**
 * Maps HTTP status codes to user-friendly error messages.
 * If the status code is not recognized, a generic error message is returned.
 */
const MESSAGES: Record<number, string> = {
  400: 'Revisa los datos ingresados.',
  404: 'No se encontró el recurso.',
  409: 'La operación no está permitida en el estado actual.',
};

// Backend messages are in English; the UI shows Spanish.
export const getErrorMessage = (error: unknown): string =>
  (error instanceof ApiError && MESSAGES[error.status]) || 'Ocurrió un error. Intenta nuevamente.';