<script setup>
import { RouterLink, useRoute, useRouter } from "vue-router";
import { ChevronLeft, ChevronRight, Moon } from "lucide-vue-next";
import { menuGroups } from "@/constants/menuItems";
import ThemeToggle from "@/components/ui/ThemeToggle.vue";
import { useAuthStore } from "@/stores/auth";
import { computed } from "vue";
const authStore = useAuthStore();

const visibleMenuGroups = computed(() => {
  return menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        // Abonelik sadece OWNER görebilir
        if (item.path === "/subscription") {
          return authStore.tenantRoleCode === "OWNER";
        }

        // Permission gerekmiyorsa göster
        if (!item.permission) {
          return true;
        }

        // Permission varsa kullanıcıda kontrol et
        return authStore.hasPermission(item.permission);
      }),
    }))
    .filter((group) => group.items.length > 0);
});

import { LogOut } from "lucide-vue-next";
const router = useRouter();
const route = useRoute();
const props = defineProps({
  collapsed: Boolean,
});

const emit = defineEmits(["toggle"]);

const logout = async () => {
  await authStore.logout();

  router.push("/login");
};
</script>

<template>
  <aside
    :class="[
      'h-screen overflow-hidden bg-base-100 border-r border-base-300 flex flex-col transition-all duration-300 ease-in-out shrink-0',
      props.collapsed ? 'w-[84px]' : 'w-[260px]',
    ]"
    :aria-expanded="!props.collapsed"
  >
    <!-- Logo -->
    <div class="h-16 border-b border-base-300 flex items-center px-4">
      <!-- SABİT LOGO -->
      <div class="w-12 flex items-center justify-center shrink-0">
        <div
          class="w-12 h-12 rounded-xl bg-primary text-primary-content flex items-center justify-center font-bold text-[34px]"
        >
          S
        </div>
      </div>

      <!-- Yazı -->
      <div
        class="overflow-hidden transition-all duration-300"
        :class="props.collapsed ? 'w-0 opacity-0' : 'w-full opacity-100 ml-3'"
      >
        <h1 class="text-lg font-bold whitespace-nowrap">SaaS</h1>
      </div>
    </div>

    <!-- Menu -->
    <div class="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">
      <div v-for="(group, index) in visibleMenuGroups" :key="group.title">
        <div v-if="index !== 0" class="my-4 border-t border-base-300" />
        <div
          class="mb-2 h-4 overflow-hidden px-4 transition-opacity duration-200"
          :class="props.collapsed ? 'opacity-0' : 'opacity-100'"
        >
          <p
            class="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-base-content/40"
          >
            {{ group.title }}
          </p>
        </div>
        <RouterLink
          v-for="item in group.items"
          :key="item.path"
          :to="item.path"
          :data-tip="props.collapsed ? item.title : ''"
          :class="[
            'relative flex items-center h-12 rounded-xl mb-1 mx-1.5 transition-all duration-300',
            props.collapsed
              ? 'grid-cols-[1fr] justify-items-center px-0'
              : 'grid-cols-[48px_1fr] px-3',
            props.collapsed ? 'tooltip tooltip-right' : '',
            route.path === item.path
              ? 'bg-primary text-primary-content'
              : 'hover:bg-base-200',
          ]"
        >
          <!-- Aktif çizgi -->
          <span
            v-if="route.path === item.path"
            class="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary shadow-[0_0_10px_theme(colors.primary)]"
          />

          <!-- SABİT İKON ALANI -->
          <div class="w-12 h-12 flex items-center justify-center shrink-0">
            <component :is="item.icon" :size="22" class="shrink-0" />
          </div>

          <!-- YAZI -->
          <div
            class="flex-1 overflow-hidden transition-all duration-300"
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
      </div>
    </div>

    <!-- Bottom -->
    <div
      class="mt-3 rounded-xl hover:bg-base-200 transition"
      :class="props.collapsed ? 'flex justify-center p-2' : 'p-3'"
    >
      <ThemeToggle :collapsed="props.collapsed" />
    </div>
    <!-- Footer -->
    <div class="border-t border-base-300 p-4 overflow-hidden">
      <div class="mt-5">
        <!-- Açık Sidebar -->
        <button
          v-if="!props.collapsed"
          @click="logout"
          class="btn btn-outline btn-error w-full rounded-xl gap-2"
        >
          <LogOut :size="18" />
          Çıkış Yap
        </button>

        <!-- Kapalı Sidebar -->
        <div v-else class="flex justify-center">
          <button @click="logout" class="btn btn-circle btn-outline btn-error">
            <LogOut :size="18" />
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>
