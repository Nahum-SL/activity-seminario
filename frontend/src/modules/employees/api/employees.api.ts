import { apiClient } from '@/shared/lib/api-client';
// API
import type { Paginated } from '@/shared/types/api.types';
// 
import type { EmployeeInput } from '../schemas/employee.schema';
// TYPES
import type { Employee, EmployeeFilters } from '../types';

/**
 * Get all employees, with optional pagination and search filters.
 * @param param
 * @param signal 
 * @returns 
 */
export function getEmployees(
  { page, pageSize, search }: EmployeeFilters,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search) params.set('search', search);
  return apiClient<Paginated<Employee>>(`/employees?${params}`, { signal });
}

/**
 * Save employee, if `id` is provided, `update` the employee, otherwise `create` a new one
 * @param param
 * @returns 
 */
export const saveEmployee = ({ id, input }: { id?: number; input: EmployeeInput }) =>
  apiClient<Employee>(id ? `/employees/${id}` : '/employees', {
    method: id ? 'PUT' : 'POST',
    body: input,
  });

/**
 * Delete employee by `id`
 * @param id 
 * @returns 
 */
export const deleteEmployee = (id: number) =>
  apiClient<void>(`/employees/${id}`, { method: 'DELETE' });