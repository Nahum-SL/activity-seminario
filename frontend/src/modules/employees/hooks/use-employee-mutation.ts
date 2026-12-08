import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteEmployee, saveEmployee } from "../api/employees.api";
import { employeeKeys } from "./use-employee-queries";

// Custom hook to save an employee and invalidate the employee list query on success
export function useSaveEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveEmployee,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}

/**
 * Delete employee mutation hook.
 * @returns 
 */
export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}
