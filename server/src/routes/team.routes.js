import { Router } from "express";

import teamController from "../controllers/team.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";
import validate from "../middleware/validation.middleware.js";

import {
  createTeamSchema,
  updateTeamSchema,
  addTeamMemberSchema,
} from "../validators/team.validator.js";

const router = Router();

router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("teams.view"),
  teamController.getAll,
);

router.get(
  "/deleted",
  authMiddleware.authenticate,
  permissionMiddleware("teams.view"),
  teamController.getDeleted,
);

router.get(
  "/my",
  authMiddleware.authenticate,
  permissionMiddleware("teams.view"),
  teamController.getMyTeams,
);

router.get(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("teams.view"),
  teamController.getById,
);

router.post(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("teams.create"),
  validate(createTeamSchema),
  teamController.create,
);

router.put(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("teams.update"),
  validate(updateTeamSchema),
  teamController.update,
);

router.delete(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("teams.delete"),
  teamController.delete,
);

router.patch(
  "/:id/restore",
  authMiddleware.authenticate,
  permissionMiddleware("teams.update"),
  teamController.restore,
);

router.get(
  "/:id/members",
  authMiddleware.authenticate,
  permissionMiddleware("teams.view"),
  teamController.getMembers,
);

router.post(
  "/:id/members",
  authMiddleware.authenticate,
  permissionMiddleware("teams.update"),
  validate(addTeamMemberSchema),
  teamController.addMember,
);

router.delete(
  "/:id/members/:profileId",
  authMiddleware.authenticate,
  permissionMiddleware("teams.update"),
  teamController.removeMember,
);

export default router;
