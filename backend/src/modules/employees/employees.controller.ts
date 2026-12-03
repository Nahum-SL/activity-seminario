import type { RequestHandler } from "express";
// SERVICES
import {
  employeeIdSchema,
  employeeInputSchema,
  listEmployeesSchema,
} from "./employees.schema.js";
import * as service from "./employees.service.js";

// GET
export const list: RequestHandler = async (req, res) => {
  res.json(await service.list(listEmployeesSchema.parse(req.query)));
};

// GET
export const getById: RequestHandler = async (req, res) => {
  const { id } = employeeIdSchema.parse(req.params);
  res.json(await service.getById(id));
};

// POST
export const create: RequestHandler = async (req, res) => {
  const employee = await service.create(employeeInputSchema.parse(req.body));
  res.status(201).json(employee);
};

// PUT
export const update: RequestHandler = async (req, res) => {
  const { id } = employeeIdSchema.parse(req.params);
  res.json(await service.update(id, employeeInputSchema.parse(req.body)));
};

// DELETE
export const remove: RequestHandler = async (req, res) => {
  const { id } = employeeIdSchema.parse(req.params);
  await service.remove(id);
  res.status(204).end();
};
