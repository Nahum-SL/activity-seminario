import { Router } from 'express';
// CONTROLLER
import * as controller from './candidates.controller.js';

// mergeParams exposes :electionId from the parent mount path.
export const candidatesRouter = Router({ mergeParams: true });
// Endpoints
candidatesRouter.route('/').get(controller.list).post(controller.create);
candidatesRouter.route('/:candidateId').put(controller.update).delete(controller.remove);