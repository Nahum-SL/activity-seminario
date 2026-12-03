import { Router } from "express";
// CONTROLLER
import * as controller from "./results.controller.js";
// ROUTE
export const resultsRouter = Router({ mergeParams: true });
// ENDPOINTS
resultsRouter.get("/", controller.getByElection);
