<script setup>
import { RouterView, useRoute } from "vue-router";
import { computed } from "vue";
import { Toaster } from "vue-sonner";


import AppLayout from "@/components/layout/AppLayout.vue";

const route = useRoute();

const useTenantLayout = computed(() => {
  const isPublicPage = route.meta.public === true;
  const isPlatformPage = route.path.startsWith("/platform");

  return !isPublicPage && !isPlatformPage;
});
</script>

<template>
  <!-- TENANT PANEL -->
  <template v-if="useTenantLayout">
    <AppLayout>
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </AppLayout>
  </template>

  <!-- PUBLIC + PLATFORM -->
  <template v-else>
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </template>

  <Toaster
    position="top-right"
    :rich-colors="true"
    :close-button="true"
    :duration="3000"
  />
</template>
