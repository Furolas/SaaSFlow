<script setup>
import { ref } from "vue";
import { RouterView } from "vue-router";

import AppSidebar from "./AppSidebar.vue";
import AppNavbar from "./AppNavbar.vue";

const collapsed = ref(localStorage.getItem("sidebarCollapsed") === "true");

const toggleSidebar = () => {
  collapsed.value = !collapsed.value;

  localStorage.setItem("sidebarCollapsed", String(collapsed.value));
};
</script>

<template>
  <div class="flex h-screen bg-base-200 overflow-hidden">
    <AppSidebar :collapsed="collapsed" @toggle="toggleSidebar" />
    <div class="flex-1 flex flex-col min-w-0">
      <AppNavbar :collapsed="collapsed" @toggle="toggleSidebar" />

      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
