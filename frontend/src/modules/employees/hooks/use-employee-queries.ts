import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getEmployees } from '../api/employees.api';
import type { EmployeeFilters } from '../types';

export const employeeKeys = {
  all: ['employees'] as const,
  list: (filters: EmployeeFilters) => [...employeeKeys.all, filters] as const,
};

export const useEmployees = (filters: EmployeeFilters) =>
  useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: ({ signal }) => getEmployees(filters, signal),
    placeholderData: keepPreviousData, // no flicker between pages
  });