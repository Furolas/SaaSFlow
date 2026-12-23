import {
  LayoutDashboard,
  Building2,
  ContactRound,
  Target,
  Users,
  UserRoundCog,
  CreditCard,
  ScrollText,
  Settings,
  ShieldCheck,
} from "lucide-vue-next";

export const menuGroups = [
  {
    title: "Ana Menü",
    items: [
      {
        title: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
      {
        title: "Firmalar",
        path: "/companies",
        icon: Building2,
        permission: "company.view",
      },
      {
        title: "Müşteriler",
        path: "/customers",
        icon: ContactRound,
        permission: "customers.view",
      },
      {
        title: "Leadler",
        path: "/leads",
        icon: Target,
        permission: "leads.view",
      },
    ],
  },

  {
    title: "Yönetim",
    items: [
      {
        title: "Çalışanlar",
        path: "/users",
        icon: Users,
        permission: "users.view",
      },
      {
        title: "Takımlar",
        path: "/teams",
        icon: UserRoundCog,
        permission: "teams.view",
      },
      {
        title: "Roller & Yetkiler",
        path: "/roles",
        icon: ShieldCheck,
        permission: "roles.manage",
      },
    ],
  },

  {
    title: "Sistem",
    items: [
      {
        title: "Abonelik",
        path: "/subscription",
        icon: CreditCard,
      },
      {
        title: "Audit Log",
        path: "/audit",
        icon: ScrollText,
        permission: "audit.view",
      },
      {
        title: "Ayarlar",
        path: "/settings",
        icon: Settings,
        permission: "settings.manage",
      },
    ],
  },
];
