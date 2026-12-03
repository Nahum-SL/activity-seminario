import type { RequestHandler } from "express";
// SCHEMAS
import { castVoteSchema, eligibilitySchema } from "./voting.schema.js";
// SERVICE
import * as service from "./voting.service.js";

/**
 * Checks if an employee is eligible to vote in a specific election.
 * @param req
 * @param res
 */
export const checkEligibility: RequestHandler = async (req, res) => {
  await service.checkEligibility(eligibilitySchema.parse(req.body));
  // Minimal response: no personal data is exposed for a given DNI.
  res.json({ eligible: true });
};

/**
 * Casts a vote for a candidate in a specific election.
 * @param req
 * @param res
 */
export const castVote: RequestHandler = async (req, res) => {
  await service.castVote(castVoteSchema.parse(req.body));
  res.status(201).json({ message: "Vote registered" });
};
