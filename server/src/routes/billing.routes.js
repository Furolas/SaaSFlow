import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import billingController from "../controllers/billing.controller.js";

const router = express.Router();

router.get(
  "/overview",
  authMiddleware.authenticate,
  billingController.overview,
);

router.post(
  "/subscribe/free",
  authMiddleware.authenticate,
  billingController.subscribeFree,
);

router.post(
  "/enterprise-request",
  authMiddleware.authenticate,
  billingController.createEnterpriseRequest,
);

router.patch(
  "/subscription/change-plan",
  authMiddleware.authenticate,
  billingController.changeSubscriptionPlan,
);

router.patch(
  "/subscription/cancel-plan-change",
  authMiddleware.authenticate,
  billingController.cancelScheduledPlanChange,
);

export default router;
