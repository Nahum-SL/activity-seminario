import { Router } from "express";
import * as controller from "./employees.controller.js";

// Se exporta por defecto
export const employeesRouter = Router();

employeesRouter.route("/").get(controller.list).post(controller.create);

employeesRouter
  .route("/:id")
  .get(controller.getById)
  .put(controller.update)
  .delete(controller.remove);
