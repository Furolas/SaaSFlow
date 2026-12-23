import { createRouter, createWebHistory } from "vue-router";

import { useAuthStore } from "@/stores/auth";

import Roles from "../pages/roles/Roles.vue";

const routes = [
  {
    path: "/",
    redirect: "/dashboard",
  },

  // ==========================
  // AUTH
  // ==========================
  {
    path: "/login",
    name: "Login",
    component: () => import("@/pages/auth/Login.vue"),
    meta: {
      public: true,
    },
  },

  {
    path: "/register/invite/:token",
    name: "InviteRegister",
    component: () => import("@/pages/auth/InviteRegister.vue"),
    meta: {
      public: true,
    },
  },

  // ==========================
  // PLATFORM / SUPER ADMIN
  // ==========================
  {
    path: "/platform",
    component: () => import("@/layouts/PlatformLayout.vue"),
    meta: {
      requiresAuth: true,
      platformOnly: true,
    },

    children: [
      {
        path: "",
        name: "PlatformDashboard",
        component: () => import("@/pages/platform/PlatformDashboard.vue"),
      },
      {
        path: "companies",
        name: "PlatformCompanies",
        component: () => import("@/pages/platform/PlatformCompanies.vue"),
      },
      {
        path: "plans",
        name: "PlatformPlans",
        component: () => import("@/pages/platform/PlatformPlans.vue"),
      },
      {
        path: "companies/:id",
        name: "PlatformCompanyDetail",
        component: () => import("@/pages/platform/PlatformCompanyDetail.vue"),
      },
      {
        path: "subscriptions",
        name: "PlatformSubscriptions",
        component: () => import("@/pages/platform/PlatformSubscriptions.vue"),
      },
      {
        path: "enterprise-requests",
        name: "PlatformEnterpriseRequests",
        component: () =>
          import("@/pages/platform/PlatformEnterpriseRequests.vue"),
      },
      {
        path: "quotas",
        name: "PlatformQuotas",
        component: () => import("@/pages/platform/PlatformQuotas.vue"),
      },
      {
        path: "invoices",
        name: "PlatformInvoices",
        component: () => import("@/pages/platform/PlatformInvoices.vue"),
      },

      {
        path: "audit",
        name: "PlatformAudit",
        component: () => import("@/pages/platform/PlatformAudit.vue"),
      },
      {
        path: "settings",
        name: "PlatformSettings",
        component: () => import("@/pages/platform/PlatformSettings.vue"),
      },
    ],
  },

  // ==========================
  // TENANT DASHBOARD
  // ==========================
  {
    path: "/dashboard",
    name: "Dashboard",
    component: () => import("@/pages/dashboard/Dashboard.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "dashboard.view",
    },
  },

  // ==========================
  // COMPANIES
  // ==========================
  {
    path: "/companies",
    name: "Companies",
    component: () => import("@/pages/companies/Companies.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "company.view",
    },
  },

  {
    path: "/companies/create",
    name: "CompanyCreate",
    component: () => import("@/pages/companies/CompanyCreate.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "company.create",
    },
  },

  {
    path: "/companies/:id",
    name: "CompanyDetail",
    component: () => import("@/pages/companies/CompanyDetail.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "company.view",
    },
  },

  // ==========================
  // CUSTOMERS
  // ==========================
  {
    path: "/customers",
    name: "Customers",
    component: () => import("@/pages/customers/Customers.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "customers.view",
    },
  },

  {
    path: "/customers/create",
    name: "CustomerCreate",
    component: () => import("@/pages/customers/CustomerCreate.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "customers.create",
    },
  },

  {
    path: "/customers/:id",
    name: "CustomerDetail",
    component: () => import("@/pages/customers/CustomerDetail.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "customers.view",
    },
  },

  {
    path: "/customers/:id/edit",
    name: "CustomerEdit",
    component: () => import("@/pages/customers/CustomerEdit.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "customers.update",
    },
  },

  // ==========================
  // LEADS
  // ==========================
  {
    path: "/leads",
    name: "Leads",
    component: () => import("@/pages/leads/Leads.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "leads.view",
    },
  },

  {
    path: "/leads/create",
    name: "LeadCreate",
    component: () => import("@/pages/leads/LeadCreate.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "leads.create",
    },
  },

  {
    path: "/leads/:id",
    name: "LeadDetail",
    component: () => import("@/pages/leads/LeadDetail.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "leads.view",
    },
  },

  {
    path: "/leads/:id/edit",
    name: "LeadEdit",
    component: () => import("@/pages/leads/LeadEdit.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "leads.update",
    },
  },

  // ==========================
  // USERS
  // ==========================
  {
    path: "/users",
    name: "Users",
    component: () => import("@/pages/users/Users.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "users.view",
    },
  },

  {
    path: "/users/create",
    name: "UserCreate",
    component: () => import("@/pages/users/UserCreate.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "users.create",
    },
  },

  {
    path: "/users/deleted",
    name: "DeletedUsers",
    component: () => import("@/pages/users/DeletedUsers.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "users.view",
    },
  },

  {
    path: "/users/edit/:id",
    name: "UserEdit",
    component: () => import("@/pages/users/UserEdit.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "users.update",
    },
  },

  {
    path: "/users/:id",
    name: "UserDetail",
    component: () => import("@/pages/users/UserDetail.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "users.view",
    },
  },

  // ==========================
  // TEAMS
  // ==========================
  {
    path: "/teams",
    name: "Teams",
    component: () => import("@/pages/teams/Teams.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "teams.view",
    },
  },

  {
    path: "/teams/create",
    name: "TeamCreate",
    component: () => import("@/pages/teams/TeamCreate.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "teams.create",
    },
  },

  {
    path: "/teams/deleted",
    name: "DeletedTeams",
    component: () => import("@/pages/teams/DeletedTeams.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "teams.view",
    },
  },

  {
    path: "/teams/edit/:id",
    name: "TeamEdit",
    component: () => import("@/pages/teams/TeamEdit.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "teams.update",
    },
  },

  {
    path: "/teams/:id",
    name: "TeamDetail",
    component: () => import("@/pages/teams/TeamDetail.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "teams.view",
    },
  },

  // ==========================
  // ROLES
  // ==========================
  {
    path: "/roles",
    name: "roles",
    component: Roles,
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "roles.manage",
    },
  },

  {
    path: "/subscription",
    name: "Subscription",
    component: () => import("@/pages/billing/Billing.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      ownerOnly: true,
    },
  },

  // ==========================
  // AUDIT
  // ==========================
  {
    path: "/audit",
    name: "AuditLogs",
    component: () => import("@/pages/audit/AuditLogs.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "audit.view",
    },
  },

  {
    path: "/audit/:id",
    name: "AuditDetail",
    component: () => import("@/pages/audit/AuditDetail.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "audit.view",
    },
  },
  {
    path: "/profile",
    name: "Profile",
    component: () => import("@/pages/profile/Profile.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
    },
  },

  // ==========================
  // SETTINGS
  // ==========================
  {
    path: "/settings",
    name: "Settings",
    component: () => import("@/pages/settings/Settings.vue"),
    meta: {
      requiresAuth: true,
      tenantOnly: true,
      permission: "settings.manage",
    },
  },

  // ==========================
  // 404
  // ==========================
  {
    path: "/:pathMatch(.*)*",
    redirect: "/dashboard",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  /*
   * Sayfa yenilendiğinde localStorage token'ından
   * çalışan ve platform rolünü tekrar oluştur.
   */
  if (!authStore.ready) {
    await authStore.initialize();
  }

  const isPublic = to.meta.public === true;

  /*
   * Login gerektiren bir sayfaya tokensız giriş.
   */
  if (!isPublic && !authStore.isAuthenticated) {
    return "/login";
  }

  /*
   * Giriş yapmış çalışan tekrar login sayfasına gelirse
   * rolüne göre doğru panele gönder.
   */
  if (to.path === "/login" && authStore.isAuthenticated) {
    return authStore.isSuperAdmin ? "/platform" : "/dashboard";
  }

  /*
   * Platform sayfaları sadece SUPER_ADMIN.
   */
  if (to.meta.platformOnly && !authStore.isSuperAdmin) {
    return "/dashboard";
  }

  /*
   * SUPER_ADMIN tenant paneline girmeye çalışırsa
   * platform paneline gönder.
   */
  if (to.meta.tenantOnly && authStore.isSuperAdmin) {
    return "/platform";
  }

  /*
   * Sadece OWNER erişebilen tenant sayfaları.
   */
  if (to.meta.ownerOnly && authStore.tenantRoleCode !== "OWNER") {
    return "/dashboard";
  }

  /*
   * Permission gerektiren tenant sayfaları.
   */
  if (to.meta.permission && !authStore.hasPermission(to.meta.permission)) {
    return "/dashboard";
  }

  return true;
});

export default router;
