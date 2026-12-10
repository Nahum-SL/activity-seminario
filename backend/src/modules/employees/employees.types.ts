import type { z } from "zod";
// TYPES
import type {
  employeeInputSchema,
  listEmployeesSchema,
} from "./employees.schema.js";

// 
export type EmployeeInput = z.infer<typeof employeeInputSchema>;
export type ListEmployeesQuery = z.infer<typeof listEmployeesSchema>;

export interface Employee extends EmployeeInput {
  id: number;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}
