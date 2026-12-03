import type { RequestHandler } from "express";
// SCHEMAS
import { resultsParamsSchema } from "./results.schema.js";
// SERVICE
import * as service from "./results.service.js";
/**
 * Retrieves the results of a specific election.
 * @param req
 * @param res
 */
export const getByElection: RequestHandler = async (req, res) => {
  const { electionId } = resultsParamsSchema.parse(req.params);
  res.json(await service.getByElection(electionId));
};
