import {
  AppError,
  ConflictError,
  NotFoundError,
} from "../../shared/errors/AppError.js";
// Utils
import { isDuplicateEntryError } from "../../shared/utils/isDuplicateEntryError.js";
import { isReferencedRowError } from "../../shared/utils/isReferencedRowError.js";

import * as repository from "./employees.repository.js";
//
import type {
  Employee,
  EmployeeInput,
  ListEmployeesQuery,
  Paginated,
} from "./employees.types.js";

const toDomainError = (error: unknown): unknown => {
  if (isDuplicateEntryError(error))
    throw new ConflictError("DNI is already registered");
  if (isReferencedRowError(error))
    throw new ConflictError("Employee has votes and cannot be deleted");
  return error;
};

export async function list(
  query: ListEmployeesQuery,
): Promise<Paginated<Employee>> {
  const { data, total } = await repository.findAll(query);
  return { data, total, page: query.page, pageSize: query.pageSize };
}

export async function getById(id: number): Promise<Employee> {
  const employee = await repository.findById(id);
  if (!employee) {
    throw new NotFoundError("Employee not found");
  }
  return employee;
}

export async function create(input: EmployeeInput): Promise<Employee> {
  try {
    return await getById(await repository.insert(input));
  } catch (error) {
    throw toDomainError(error);
  }
}

export async function update(
  id: number,
  input: EmployeeInput,
): Promise<Employee> {
  try {
    await repository.update(id, input);
    return await getById(id);
  } catch (error) {
    throw toDomainError(error);
  }
}

export async function remove(id: number): Promise<void> {
  try {
    const deleted = await repository.remove(id);
    if (deleted === 0) throw new NotFoundError("Employee not found");
  } catch (error) {
    throw toDomainError(error);
  }
}
