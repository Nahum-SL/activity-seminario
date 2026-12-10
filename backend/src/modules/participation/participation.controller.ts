import type { RequestHandler } from 'express';
// SCHEMA
import { lookupSchema } from './participation.schema.js';
// SERVICE
import * as service from './participation.service.js';

// Search by dni
export const lookup: RequestHandler = async (req, res) => {
  res.json(await service.lookupByDni(lookupSchema.parse(req.body)));
};