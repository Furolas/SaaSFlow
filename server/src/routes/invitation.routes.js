import { Router } from "express";

import invitationController from "../controllers/invitation.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// Yetkili kullanıcı çalışan daveti oluşturur
router.post(
  "/",
  authMiddleware.authenticate,
  invitationController.createInvitation,
);

// Public - çalışan davet linkini doğrular
router.get("/:token", invitationController.getInvitation);

router.post("/:token/register", invitationController.registerWithInvitation);

export default router;
