import express from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import platformMiddleware from "../middleware/platform.middleware.js";

import platformController from "../controllers/platform.controller.js";

import validate from "../middleware/validation.middleware.js";

import {
  createPlanSchema,
  updatePlanSchema,
  updatePlanStatusSchema,
  createSubscriptionSchema,
  updateSubscriptionSchema,
  createInvoiceSchema,
  updateInvoiceSchema,
  updateInvoiceStatusSchema,
  updatePlatformSettingsSchema,
} from "../validators/platform.validator.js";

const router = express.Router();

router.get(
  "/me",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.me,
);

router.get(
  "/dashboard",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.dashboard,
);

router.get(
  "/companies",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.companies,
);

router.get(
  "/companies/:id",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.companyDetail,
);

router.get(
  "/dashboard/activity",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.dashboardActivity,
);

router.get(
  "/dashboard/recent",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.dashboardRecent,
);

router.get(
  "/plans",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.plans,
);

router.post(
  "/plans",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(createPlanSchema),
  platformController.createPlan,
);

router.put(
  "/plans/:id",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(updatePlanSchema),
  platformController.updatePlan,
);

router.patch(
  "/plans/:id/status",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(updatePlanStatusSchema),
  platformController.updatePlanStatus,
);

router.delete(
  "/plans/:id",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.deletePlan,
);

router.get(
  "/subscriptions",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.subscriptions,
);

router.post(
  "/subscriptions",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(createSubscriptionSchema),
  platformController.createSubscription,
);

router.put(
  "/subscriptions/:id",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(updateSubscriptionSchema),
  platformController.updateSubscription,
);

router.post(
  "/subscriptions/:id/renew",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.renewSubscription,
);

router.patch(
  "/subscriptions/:id/cancel",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.cancelSubscription,
);

router.get(
  "/quotas",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.quotas,
);

router.post(
  "/invoices/generate-recurring",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.generateRecurringInvoices,
);

router.get(
  "/invoices",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.invoices,
);

router.post(
  "/invoices",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(createInvoiceSchema),
  platformController.createInvoice,
);

router.put(
  "/invoices/:id",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(updateInvoiceSchema),
  platformController.updateInvoice,
);

router.patch(
  "/invoices/:id/status",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(updateInvoiceStatusSchema),
  platformController.updateInvoiceStatus,
);

router.get(
  "/audit-logs",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.auditLogs,
);

router.get(
  "/enterprise-requests",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.enterpriseRequests,
);

router.patch(
  "/enterprise-requests/:id/status",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.updateEnterpriseRequestStatus,
);

router.post(
  "/enterprise-contracts/sync-lifecycle",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.syncEnterpriseContractLifecycle,
);

router.get(
  "/enterprise-contracts/request/:requestId",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.getEnterpriseContractByRequestId,
);

router.post(
  "/enterprise-contracts",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.createEnterpriseContract,
);

router.post(
  "/enterprise-contracts/:id/activate",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.activateEnterpriseContract,
);

router.patch(
  "/enterprise-contracts/:id/cancel",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.cancelEnterpriseContract,
);

router.get(
  "/settings",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  platformController.settings,
);

router.put(
  "/settings",
  authMiddleware.authenticate,
  platformMiddleware.requireSuperAdmin,
  validate(updatePlatformSettingsSchema),
  platformController.updateSettings,
);

export default router;
