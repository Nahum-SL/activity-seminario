import { Router } from "express";
import * as controller from "./employees.controller.js";

// Se exporta por defecto
export const employeesRouter = Router();

// ENDPOINTS
// GET
employeesRouter.route("/").get(controller.list).post(controller.create);
// (GET - PUT - DELETE) /:id
employeesRouter
  .route("/:id")
  .get(controller.getById)
  .put(controller.update)
  .delete(controller.remove);