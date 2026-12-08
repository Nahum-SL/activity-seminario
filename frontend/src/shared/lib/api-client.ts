// HANDLE API ERRORS
import { ApiError } from "./api-error";

// CONFIG: BASE AND TIMEOUT
const BASE_URL = "/api/v1";
const TIMEOUT_MS = 10_000;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Makes an API request to the specified path with the given options.
 * @param path
 * @param param1 
 * @returns 
 */
export async function apiClient<T>(
  path: string,
  { method = "GET", body, signal }: RequestOptions = {},
): Promise<T> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });

  if (response.status === 204) return undefined as T;

  // A proxy or server failure may return a non-JSON body.
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message ?? response.statusText,
      payload?.details,
    );
  }
  if (payload === null)
    throw new ApiError(response.status, "Invalid response body");

  return payload as T;
}
