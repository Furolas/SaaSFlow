import express from "express";

import leadController from "../controllers/lead.controller.js";
import leadActivityController from "../controllers/leadActivity.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";
import validate from "../middleware/validation.middleware.js";

import {
  createLeadSchema,
  updateLeadSchema,
} from "../validators/lead.validator.js";

const router = express.Router();

router.get(
  "/sources",
  authMiddleware.authenticate,
  permissionMiddleware("leads.view"),
  leadController.getSources,
);

router.get(
  "/pipeline",
  authMiddleware.authenticate,
  permissionMiddleware("leads.view"),
  leadController.getPipeline,
);

router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("leads.view"),
  leadController.getAll,
);

router.get(
  "/:id/activities",
  authMiddleware.authenticate,
  permissionMiddleware("leads.view"),
  leadController.getActivities,
);

router.post(
  "/:id/activities",
  authMiddleware.authenticate,
  permissionMiddleware("leads.update"),
  leadActivityController.create,
);

router.get(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("leads.view"),
  leadController.getById,
);

router.post(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("leads.create"),
  validate(createLeadSchema),
  leadController.create,
);

router.put(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("leads.update"),
  validate(updateLeadSchema),
  leadController.update,
);

router.delete(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("leads.delete"),
  leadController.delete,
);

export default router;
