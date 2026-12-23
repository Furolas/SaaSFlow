<script setup>
import { ref, onMounted } from "vue";
import { Moon, Sun } from "lucide-vue-next";

const { collapsed } = defineProps({
  collapsed: Boolean,
});

const isDark = ref(false);

onMounted(() => {
  const savedTheme = localStorage.getItem("theme") || "dark";

  isDark.value = savedTheme === "dark";

  document.documentElement.dataset.theme = savedTheme;
});

const toggleTheme = () => {
  isDark.value = !isDark.value;

  const theme = isDark.value ? "dark" : "light";

  document.documentElement.dataset.theme = theme;

  localStorage.setItem("theme", theme);
};
</script>

<template>
  <div
    :class="[
      'flex items-center transition-all duration-300',
      collapsed ? 'justify-center' : 'justify-between w-full',
    ]"
  >
    <!-- Yazı -->
    <span
      v-if="!collapsed"
      class="text-sm font-medium transition-colors duration-300"
      :class="isDark ? 'text-primary' : 'text-warning'"
    >
      {{ isDark ? "🌙 Dark" : "☀️ Light" }}
    </span>

    <!-- Toggle -->
    <button
      @click="toggleTheme"
      class="relative w-16 h-9 rounded-full overflow-hidden border border-base-300 transition-all duration-300 cursor-pointer"
      :class="isDark ? 'bg-slate-800' : 'bg-amber-200'"
    >
      <div
        class="absolute top-1 left-1 w-7 h-7 rounded-full bg-white shadow-lg transition-all duration-500 flex items-center justify-center"
        :class="
          isDark ? 'translate-x-7 rotate-[360deg]' : 'translate-x-0 rotate-0'
        "
      >
        <Sun v-if="!isDark" class="w-4 h-4 text-yellow-500" />

        <Moon v-else class="w-4 h-4 text-slate-700" />
      </div>
    </button>
  </div>
</template>
