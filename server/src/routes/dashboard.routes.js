import express from "express";

import dashboardController from "../controllers/dashboard.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("dashboard.view"),
  dashboardController.getDashboard,
);

router.get(
  "/pipeline",
  authMiddleware.authenticate,
  permissionMiddleware("dashboard.view"),
  dashboardController.getPipelineChart,
);

router.get(
  "/lead-status",
  authMiddleware.authenticate,
  permissionMiddleware("dashboard.view"),
  dashboardController.getLeadStatusChart,
);

router.get(
  "/monthly-sales",
  authMiddleware.authenticate,
  permissionMiddleware("dashboard.view"),
  dashboardController.getMonthlySalesChart,
);

router.get(
  "/charts",
  authMiddleware.authenticate,
  permissionMiddleware("dashboard.view"),
  dashboardController.getLeadStatusChart,
);

export default router;
