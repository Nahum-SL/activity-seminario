import db from "../../database/knex.js";

import { escapeLike } from "../../shared/utils/escapeLike.js";

import type {
  Employee,
  EmployeeInput,
  ListEmployeesQuery,
} from "./employees.types.js";

const TABLE = "employees";

const COLUMNS = {
  id: "id",
  dni: "dni",
  firstName: "first_name",
  lastName: "last_name",
  gender: "gender",
  birthDate: "birth_date",
  contractType: "contract_type",
};
// Funcion de mapeo base para obtener las variables esperadas de la interfaz EmployeeInput
const toRow = (input: EmployeeInput) => ({
  dni: input.dni,
  first_name: input.firstName,
  last_name: input.lastName,
  gender: input.gender,
  birth_date: input.birthDate,
  contract_type: input.contractType,
});

// GET
export async function findAll({ page, pageSize, search }: ListEmployeesQuery) {
  const query = db(TABLE);

  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    query.where((builder) => {
      builder
        .where("dni", "like", pattern)
        .orWhere("first_name", "like", pattern)
        .orWhere("last_name", "like", pattern);
    });
  }

  const [countRows, data] = await Promise.all([
    query.clone().count({ total: "*" }),
    query
      .clone()
      .select(COLUMNS)
      .orderBy(["last_name", "first_name", "id"])
      .limit(pageSize)
      .offset((page - 1) * pageSize),
  ]);

  return { data: data as Employee[], total: Number(countRows[0]?.total ?? 0) };
}

// GET :/id
export async function findById(id: number): Promise<Employee | undefined> {
  return db(TABLE).select(COLUMNS).where({ id }).first();
}

// POST
export async function insert(input: EmployeeInput): Promise<number> {
  const [id] = await db(TABLE).insert(toRow(input));

  if (id === undefined) {
    throw new Error("Employee insertion did not return an ID");
  }

  return Number(id);
}

// PUT
export async function update(id: number, input: EmployeeInput): Promise<void> {
  // The migration does not auto-update updated_at.
  await db(TABLE)
    .where({ id })
    .update({ ...toRow(input), updated_at: db.fn.now() });
}

// DELETE
export async function remove(id: number): Promise<number> {
  return db(TABLE).where({ id }).del();
}
