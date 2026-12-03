import type { RequestHandler } from "express";
// SHARED
import { idParamSchema } from "../../shared/schemas/idParamas.shema.js";
import { electionInputSchema } from "./elections.schema.js";
// SERVICE
import * as service from "./elections.service.js";

const parseId = (params: unknown): number => idParamSchema.parse(params).id;

export const list: RequestHandler = async (_req, res) => {
  res.json(await service.list());
};

export const getById: RequestHandler = async (req, res) => {
  res.json(await service.getById(parseId(req.params)));
};

export const create: RequestHandler = async (req, res) => {
  res
    .status(201)
    .json(await service.create(electionInputSchema.parse(req.body)));
};

export const update: RequestHandler = async (req, res) => {
  const id = parseId(req.params);
  res.json(await service.update(id, electionInputSchema.parse(req.body)));
};

export const publish: RequestHandler = async (req, res) => {
  res.json(await service.publish(parseId(req.params)));
};

export const cancel: RequestHandler = async (req, res) => {
  res.json(await service.cancel(parseId(req.params)));
};
