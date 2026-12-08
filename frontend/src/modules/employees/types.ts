// SCHEMA
import type { EmployeeInput } from './schemas/employee.schema';

// Employee interface extends EmployeeInput and adds an id property
export interface Employee extends EmployeeInput {
  id: number;
}
// Filters for fetching employees, including pagination and search
export interface EmployeeFilters {
  page: number;
  pageSize: number;
  search: string;
}