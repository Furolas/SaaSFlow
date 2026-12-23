<script setup>
import { RouterLink, useRoute, useRouter } from "vue-router";
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Gauge,
  ReceiptText,
  ScrollText,
  Settings,
  Boxes,
  MessagesSquare,
  LogOut,
} from "lucide-vue-next";

import ThemeToggle from "@/components/ui/ThemeToggle.vue";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const props = defineProps({
  collapsed: Boolean,
});

const menuGroups = [
  {
    title: "Platform",
    items: [
      {
        title: "Dashboard",
        path: "/platform",
        icon: LayoutDashboard,
        enabled: true,
      },
      {
        title: "Şirketler",
        path: "/platform/companies",
        icon: Building2,
        enabled: true,
      },
    ],
  },

  {
    title: "Abonelik Yönetimi",
    items: [
      {
        title: "Planlar",
        path: "/platform/plans",
        icon: Boxes,
        enabled: true,
      },
      {
        title: "Abonelikler",
        path: "/platform/subscriptions",
        icon: CreditCard,
        enabled: true,
      },
      {
        title: "Enterprise Talepleri",
        path: "/platform/enterprise-requests",
        icon: MessagesSquare,
        enabled: true,
      },
      {
        title: "Kotalar",
        path: "/platform/quotas",
        icon: Gauge,
        enabled: true,
      },
      {
        title: "Faturalar",
        path: "/platform/invoices",
        icon: ReceiptText,
        enabled: true,
      },
    ],
  },

  {
    title: "Sistem",
    items: [
      {
        title: "Global Audit",
        path: "/platform/audit",
        icon: ScrollText,
        enabled: true,
      },
      {
        title: "Sistem Ayarları",
        path: "/platform/settings",
        icon: Settings,
        enabled: true,
      },
    ],
  },
];

const isActive = (path) => {
  if (path === "/platform") {
    return route.path === "/platform";
  }

  return route.path.startsWith(path);
};

const logout = async () => {
  await authStore.logout();

  router.push("/login");
};
</script>

<template>
  <aside
    :class="[
      'sticky top-0 h-screen overflow-hidden bg-base-100 border-r border-base-300 flex flex-col transition-[width] duration-300 ease-in-out shrink-0',
      props.collapsed ? 'w-[84px]' : 'w-[260px]',
    ]"
  >
    <!-- LOGO -->
    <div class="h-16 border-b border-base-300 flex items-center px-4">
      <div class="w-12 flex items-center justify-center shrink-0">
        <div
          class="w-12 h-12 rounded-xl bg-primary text-primary-content flex items-center justify-center font-bold text-[34px]"
        >
          S
        </div>
      </div>

      <div
        class="overflow-hidden transition-[width,opacity,margin] duration-300"
        :class="props.collapsed ? 'w-0 opacity-0' : 'w-full opacity-100 ml-3'"
      >
        <h1 class="text-lg font-bold whitespace-nowrap">SaaS</h1>
      </div>
    </div>

    <!-- MENU -->
    <div class="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">
      <div v-for="(group, groupIndex) in menuGroups" :key="group.title">
        <div v-if="groupIndex !== 0" class="my-4 border-t border-base-300" />

        <div class="mb-2 h-4 overflow-hidden px-4">
          <p
            class="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-base-content/40 transition-opacity duration-200"
            :class="props.collapsed ? 'opacity-0' : 'opacity-100'"
          >
            {{ group.title }}
          </p>
        </div>

        <template v-for="item in group.items" :key="item.path">
          <!-- AKTİF MENÜ -->
          <RouterLink
            v-if="item.enabled"
            :to="item.path"
            :data-tip="props.collapsed ? item.title : ''"
            :class="[
              'relative flex items-center h-12 rounded-xl mb-1 mx-1.5 transition-[background-color,color] duration-200',
              props.collapsed ? 'justify-center px-0' : 'px-3',
              props.collapsed ? 'tooltip tooltip-right' : '',
              isActive(item.path)
                ? 'bg-primary text-primary-content'
                : 'hover:bg-base-200',
            ]"
          >
            <span
              v-if="isActive(item.path)"
              class="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary-content/80"
            />

            <div class="w-12 h-12 flex items-center justify-center shrink-0">
              <component :is="item.icon" :size="22" class="shrink-0" />
            </div>

            <div
              class="flex-1 overflow-hidden transition-[max-width,opacity,margin] duration-300"
              :class="
                props.collapsed
                  ? 'max-w-0 opacity-0 ml-0'
                  : 'max-w-[160px] opacity-100 ml-3'
              "
            >
              <span class="block truncate whitespace-nowrap font-medium">
                {{ item.title }}
              </span>
            </div>
          </RouterLink>

          <!-- HENÜZ YAPILMAMIŞ MENÜ -->
          <div
            v-else
            :data-tip="props.collapsed ? `${item.title} - Yakında` : ''"
            :class="[
              'relative flex items-center h-12 rounded-xl mb-1 mx-1.5 cursor-not-allowed opacity-35',
              props.collapsed
                ? 'justify-center px-0 tooltip tooltip-right'
                : 'px-3',
            ]"
          >
            <div class="w-12 h-12 flex items-center justify-center shrink-0">
              <component :is="item.icon" :size="22" />
            </div>

            <div v-if="!props.collapsed" class="flex-1 ml-3 overflow-hidden">
              <span class="block truncate font-medium">
                {{ item.title }}
              </span>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- THEME -->
    <div
      class="rounded-xl hover:bg-base-200 transition mx-3 mb-2"
      :class="props.collapsed ? 'flex justify-center p-2' : 'p-3'"
    >
      <ThemeToggle :collapsed="props.collapsed" />
    </div>

    <!-- LOGOUT -->
    <div class="border-t border-base-300 p-4 overflow-hidden">
      <button
        v-if="!props.collapsed"
        type="button"
        class="btn btn-outline btn-error w-full rounded-xl gap-2"
        @click="logout"
      >
        <LogOut :size="18" />
        Çıkış Yap
      </button>

      <div v-else class="flex justify-center">
        <button
          type="button"
          class="btn btn-circle btn-outline btn-error"
          @click="logout"
        >
          <LogOut :size="18" />
        </button>
      </div>
    </div>
  </aside>
</template>
