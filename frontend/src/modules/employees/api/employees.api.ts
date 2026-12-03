import { apiClient } from '@/shared/lib/api-client';
import type { Paginated } from '@/shared/types/api.types';
// 
import type { EmployeeInput } from '../schemas/employee.schema';
// TYPES
import type { Employee, EmployeeFilters } from '../types';

export function getEmployees(
  { page, pageSize, search }: EmployeeFilters,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search) params.set('search', search);
  return apiClient<Paginated<Employee>>(`/employees?${params}`, { signal });
}

export const saveEmployee = ({ id, input }: { id?: number; input: EmployeeInput }) =>
  apiClient<Employee>(id ? `/employees/${id}` : '/employees', {
    method: id ? 'PUT' : 'POST',
    body: input,
  });

export const deleteEmployee = (id: number) =>
  apiClient<void>(`/employees/${id}`, { method: 'DELETE' });