import { Router } from "express";

import userController from "../controllers/user.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";
import validate from "../middleware/validation.middleware.js";

import {
  createUserSchema,
  updateUserSchema,
  updateUserStatusSchema,
} from "../validators/user.validator.js";

const router = Router();

router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("users.view"),
  userController.getAll,
);

router.get(
  "/deleted",
  authMiddleware.authenticate,
  permissionMiddleware("users.view"),
  userController.getDeleted,
);

router.post(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("users.create"),
  validate(createUserSchema),
  userController.create,
);

router.patch(
  "/:id/restore",
  authMiddleware.authenticate,
  permissionMiddleware("users.update"),
  userController.restore,
);

router.patch(
  "/:id/status",
  authMiddleware.authenticate,
  permissionMiddleware("users.update"),
  validate(updateUserStatusSchema),
  userController.updateStatus,
);

router.put(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("users.update"),
  validate(updateUserSchema),
  userController.update,
);

router.delete(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("users.delete"),
  userController.delete,
);

router.get(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("users.view"),
  userController.getById,
);

export default router;
