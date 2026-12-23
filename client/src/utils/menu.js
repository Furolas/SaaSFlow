import {
  LayoutDashboard,
  Users,
  UserPlus,
  Building2,
  FileText,
  Receipt,
  Settings,
  Moon,
} from "lucide-vue-next";

export const menuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    title: "Müşteriler",
    icon: Users,
    path: "/customers",
  },
  {
    title: "Leadler",
    icon: UserPlus,
    path: "/leads",
  },
  {
    title: "Firmalar",
    icon: Building2,
    path: "/companies",
  },
  {
    title: "Teklifler",
    icon: FileText,
    path: "/quotes",
  },
  {
    title: "Faturalar",
    icon: Receipt,
    path: "/invoices",
  },
  {
    title: "Ayarlar",
    icon: Settings,
    path: "/settings",
  },
];
