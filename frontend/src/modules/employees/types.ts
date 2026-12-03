import type { EmployeeInput } from './schemas/employee.schema';

export interface Employee extends EmployeeInput {
  id: number;
}

export interface EmployeeFilters {
  page: number;
  pageSize: number;
  search: string;
}