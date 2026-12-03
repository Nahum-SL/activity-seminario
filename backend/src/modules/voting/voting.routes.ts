import { Router } from 'express';
// CONTROLLER
import * as controller from './voting.controller.js';
// ROUTE
export const votingRouter = Router();

// ENDPOINTS
votingRouter.post('/eligibility', controller.checkEligibility);
votingRouter.post('/votes', controller.castVote);