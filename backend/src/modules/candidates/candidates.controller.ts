import type { RequestHandler } from 'express';
// SCHEMASc
import {
  candidateInputSchema,
  candidateParamsSchema,
  electionParamsSchema,
} from './candidates.schema.js';
// SERVICE
import * as service from './candidates.service.js';

export const list: RequestHandler = async (req, res) => {
  const { electionId } = electionParamsSchema.parse(req.params);
  res.json(await service.list(electionId));
};

export const create: RequestHandler = async (req, res) => {
  const { electionId } = electionParamsSchema.parse(req.params);
  const candidate = await service.create(electionId, candidateInputSchema.parse(req.body));
  res.status(201).json(candidate);
};

export const update: RequestHandler = async (req, res) => {
  const { electionId, candidateId } = candidateParamsSchema.parse(req.params);
  const input = candidateInputSchema.parse(req.body);
  res.json(await service.update(electionId, candidateId, input));
};

export const remove: RequestHandler = async (req, res) => {
  const { electionId, candidateId } = candidateParamsSchema.parse(req.params);
  await service.remove(electionId, candidateId);
  res.status(204).end();
};