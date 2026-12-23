<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";

import { useSidebar } from "@/composables/useSidebar";
import { useAuthStore } from "@/stores/auth";

import menu from "@/utils/menu";

const { isCollapsed } = useSidebar();
const authStore = useAuthStore();

const currentRole = computed(() => {
  return authStore.user?.profile?.role?.code || null;
});

/*
 * Şimdilik güvenli bir başlangıç yapıyoruz.
 *
 * OWNER  -> tüm tenant paneli
 * ADMIN  -> yönetim ekranlarının çoğu
 * MANAGER -> operasyon ekranları
 * EMPLOYEE -> sadece temel çalışma ekranları
 * VIEWER -> sadece görüntüleme odaklı ekranlar
 *
 * Daha sonra bunu DB permission sistemiyle tamamen dinamik yapacağız.
 */
const roleAllowedPaths = {
  OWNER: [
    "/dashboard",
    "/companies",
    "/customers",
    "/leads",
    "/users",
    "/teams",
    "/roles",
    "/subscription",
    "/audit",
    "/settings",
  ],

  ADMIN: [
    "/dashboard",
    "/companies",
    "/customers",
    "/leads",
    "/users",
    "/teams",
    "/audit",
    "/settings",
  ],

  MANAGER: ["/dashboard", "/customers", "/leads", "/teams"],

  EMPLOYEE: ["/dashboard"],

  VIEWER: ["/dashboard"],
};

const visibleMenu = computed(() => {
  const role = currentRole.value;

  if (!role) {
    return [];
  }

  const allowedPaths = roleAllowedPaths[role] || [];

  return menu.filter((item) => {
    return allowedPaths.includes(item.path);
  });
});

const canSeeSettings = computed(() => {
  return ["OWNER", "ADMIN"].includes(currentRole.value);
});
</script>

<template>
  <aside
    :class="[
      'h-screen bg-base-100 border-r border-base-300 transition-all duration-300 flex flex-col',
      isCollapsed ? 'w-20' : 'w-64',
    ]"
  >
    <!-- Logo -->
    <div class="h-16 flex items-center justify-center border-b border-base-300">
      <div
        v-if="isCollapsed"
        class="w-10 h-10 rounded-xl bg-primary text-primary-content flex items-center justify-center text-xl font-bold"
      >
        ⚡
      </div>

      <div v-else class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-xl bg-primary text-primary-content flex items-center justify-center text-xl font-bold"
        >
          ⚡
        </div>

        <div>
          <h2 class="font-bold text-lg">SaaS CRM</h2>

          <p class="text-xs opacity-60">Management</p>
        </div>
      </div>
    </div>

    <!-- Menü -->
    <div class="flex-1 px-3 py-5 space-y-2">
      <RouterLink
        v-for="item in visibleMenu"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-4 h-12 px-4 rounded-xl hover:bg-base-200 transition-all duration-200"
        active-class="bg-primary text-primary-content"
      >
        <span class="text-xl">
          {{ item.icon }}
        </span>

        <span v-if="!isCollapsed" class="font-medium">
          {{ item.name }}
        </span>
      </RouterLink>
    </div>

    <!-- Footer -->
    <div v-if="canSeeSettings" class="border-t border-base-300 p-4">
      <RouterLink to="/settings" class="btn btn-ghost w-full justify-start">
        <span>⚙️</span>

        <span v-if="!isCollapsed"> Ayarlar </span>
      </RouterLink>
    </div>
  </aside>
</template>
