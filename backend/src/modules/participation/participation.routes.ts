import { Router } from 'express';
// CONTROLLER
import * as controller from './participation.controller.js';

// ROUTE
export const participationRouter = Router();
// POST (not GET) so the DNI never appears in the URL or access logs.
participationRouter.post('/lookup', controller.lookup);