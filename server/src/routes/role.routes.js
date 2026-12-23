import { Router } from "express";
import roleController from "../controllers/role.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";

const router = Router();

router.use(authMiddleware.authenticate);

router.get(
  "/permissions",
  permissionMiddleware("roles.manage"),
  roleController.getPermissions,
);

router.get(
  "/:roleId/permissions",
  permissionMiddleware("roles.manage"),
  roleController.getRolePermissions,
);

router.put(
  "/:roleId/permissions",
  permissionMiddleware("roles.manage"),
  roleController.updateRolePermissions,
);

router.get("/", permissionMiddleware("roles.manage"), roleController.getRoles);

export default router;
