<script setup>
import { RouterView } from "vue-router";
import AppSidebar from "@/components/layout/AppSidebar.vue";
import AppNavbar from "@/components/layout/AppNavbar.vue";

import { ref } from "vue";

const collapsed = ref(localStorage.getItem("sidebarCollapsed") === "true");
const toggleSidebar = () => {
  collapsed.value = !collapsed.value;

  localStorage.setItem("sidebarCollapsed", String(collapsed.value));
};
</script>

<template>
  <div class="flex h-screen bg-base-200 overflow-hidden">
    <AppSidebar :collapsed="collapsed" @toggle="toggleSidebar" />

    <div class="flex-1 flex flex-col overflow-hidden">
      <AppNavbar :collapsed="collapsed" @toggle="toggleSidebar" />

      <main class="flex-1 overflow-y-auto">
        <RouterView />
      </main>
    </div>
  </div>
</template>
