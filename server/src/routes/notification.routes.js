import { Router } from "express";

import notificationController from "../controllers/notification.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import profileMiddleware from "../middleware/profile.middleware.js";

const router = Router();

router.use(authMiddleware.authenticate, profileMiddleware);

router.get("/", notificationController.getNotifications);

router.get("/unread-count", notificationController.getUnreadCount);

router.patch("/read-all", notificationController.markAllAsRead);

router.patch("/:notificationId/read", notificationController.markAsRead);

export default router;
