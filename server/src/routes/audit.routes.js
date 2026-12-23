import { Router } from "express";

import auditController from "../controllers/audit.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";

const router = Router();

router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("audit.view"),
  auditController.getAll,
);

router.get(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("audit.view"),
  auditController.getById,
);

export default router;
