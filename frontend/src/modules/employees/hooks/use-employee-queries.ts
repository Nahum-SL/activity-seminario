import { keepPreviousData, useQuery } from '@tanstack/react-query';
// API
import { getEmployees } from '../api/employees.api';
// TYPES
import type { EmployeeFilters } from '../types';

// Query keys for employee-related queries
export const employeeKeys = {
  all: ['employees'] as const,
  list: (filters: EmployeeFilters) => [...employeeKeys.all, filters] as const,
};

// Custom hook to fetch employees based on provided filters
export const useEmployees = (filters: EmployeeFilters) =>
  useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: ({ signal }) => getEmployees(filters, signal),
    placeholderData: keepPreviousData, // no flicker between pages
  });