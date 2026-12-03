export function isReferencedRowError(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    error.code === "ER_ROW_IS_REFERENCED_2"
  );
}
