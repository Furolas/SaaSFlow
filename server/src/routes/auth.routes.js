import { Router } from "express";
import authController from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import platformSettingsMiddleware from "../middleware/platform-settings.middleware.js";

const router = Router();

router.post(
  "/register",
  platformSettingsMiddleware.checkRegistration,
  authController.register,
);

router.post("/login", authController.login);

router.get("/me", authMiddleware.authenticate, authController.me);

router.patch(
  "/profile",
  authMiddleware.authenticate,
  authController.updateProfile,
);

router.post(
  "/change-password",
  authMiddleware.authenticate,
  authController.changePassword,
);

export default router;
