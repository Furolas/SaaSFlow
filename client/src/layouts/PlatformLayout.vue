<script setup>
import { computed, ref } from "vue";
import { RouterView, useRoute } from "vue-router";
import { Menu } from "lucide-vue-next";

import PlatformSidebar from "@/components/platform/PlatformSidebar.vue";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const authStore = useAuthStore();

const sidebarCollapsed = ref(false);

const platformTitle = computed(() => {
  if (route.path === "/platform") {
    return "Dashboard";
  }

  if (route.path.startsWith("/platform/companies")) {
    return "Şirketler";
  }

  if (route.path.startsWith("/platform/plans")) {
    return "Planlar";
  }

  if (route.path.startsWith("/platform/subscriptions")) {
    return "Abonelikler";
  }

  if (route.path.startsWith("/platform/quotas")) {
    return "Kotalar";
  }

  if (route.path.startsWith("/platform/invoices")) {
    return "Faturalar";
  }

  if (route.path.startsWith("/platform/audit")) {
    return "Global Audit";
  }

  if (route.path.startsWith("/platform/settings")) {
    return "Sistem Ayarları";
  }

  return "Platform";
});


const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};
</script>

<template>
  <div class="flex min-h-screen bg-base-200 text-base-content">
    <PlatformSidebar :collapsed="sidebarCollapsed" />

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-base-300 bg-base-100 px-5 lg:px-6"
      >
        <div class="flex items-center gap-4">
          <button
            type="button"
            class="btn btn-square btn-ghost"
            @click="toggleSidebar"
          >
            <Menu :size="22" />
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div class="hidden text-right sm:block">
            <p class="text-sm font-semibold">
              {{ authStore.user?.email || "Super Admin" }}
            </p>

            <p class="text-xs text-base-content/50">Super Admin</p>
          </div>

          <div
            class="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-bold text-primary-content"
          >
            {{ (authStore.user?.email || "S").charAt(0).toUpperCase() }}
          </div>
        </div>
      </header>

      <main class="flex-1 overflow-auto p-6 lg:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
