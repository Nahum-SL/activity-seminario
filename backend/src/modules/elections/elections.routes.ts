import { Router } from "express";
// CONTROLLER
import * as controller from "./elections.controller.js";

// ROUTE
export const electionsRouter = Router();

// ENDPOINTS
electionsRouter.route("/").get(controller.list).post(controller.create);
electionsRouter.route("/:id").get(controller.getById).put(controller.update);
electionsRouter.post("/:id/publish", controller.publish);
electionsRouter.post("/:id/cancel", controller.cancel);
