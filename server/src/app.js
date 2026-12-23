import express from "express";
import cors from "cors";
import platformSettingsMiddleware from "./middleware/platform-settings.middleware.js";

import healthRoutes from "./routes/health.routes.js";

import authRoutes from "./routes/auth.routes.js";

import errorMiddleware from "./middleware/error.middleware.js";

import companyRoutes from "./routes/company.routes.js";

import userRoutes from "./routes/user.routes.js";

import customerRoutes from "./routes/customer.routes.js";

import leadRoutes from "./routes/lead.routes.js";

import dashboardRoutes from "./routes/dashboard.routes.js";

import teamRoutes from "./routes/team.routes.js";

import auditRoutes from "./routes/audit.routes.js";

import platformRoutes from "./routes/platform.routes.js";

import roleRoutes from "./routes/role.routes.js";

import billingRoutes from "./routes/billing.routes.js";

import notificationRoutes from "./routes/notification.routes.js";

import invitationRoutes from "./routes/invitation.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "saas-crm-api",
    version: "1.0.0",
  });
});

app.use("/health/db", healthRoutes);

app.use("/api/auth", authRoutes);

app.use(
  "/api/companies",
  platformSettingsMiddleware.checkMaintenance,
  companyRoutes,
);

app.use("/api/users", platformSettingsMiddleware.checkMaintenance, userRoutes);

app.use(
  "/api/customers",
  platformSettingsMiddleware.checkMaintenance,
  customerRoutes,
);

app.use("/api/leads", platformSettingsMiddleware.checkMaintenance, leadRoutes);

app.use(
  "/api/dashboard",
  platformSettingsMiddleware.checkMaintenance,
  dashboardRoutes,
);

app.use("/api/teams", platformSettingsMiddleware.checkMaintenance, teamRoutes);

app.use("/api/roles", platformSettingsMiddleware.checkMaintenance, roleRoutes);

app.use(
  "/api/notifications",
  platformSettingsMiddleware.checkMaintenance,
  notificationRoutes,
);

app.use("/api/audit", platformSettingsMiddleware.checkMaintenance, auditRoutes);

app.use(
  "/api/billing",
  platformSettingsMiddleware.checkMaintenance,
  billingRoutes,
);

app.use("/api/platform", platformRoutes);

app.use(
  "/api/invitations",
  platformSettingsMiddleware.checkMaintenance,
  invitationRoutes,
);

app.use(errorMiddleware);

export default app;
