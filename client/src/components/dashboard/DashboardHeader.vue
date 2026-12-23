<script setup>
import { computed } from "vue";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();

const currentDate = computed(() =>
  new Date().toLocaleDateString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
);

const greeting = computed(() => {
  const hour = new Date().getHours();

  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi Günler";
  return "İyi Akşamlar";
});
</script>

<template>
  <div class="flex items-start justify-between mb-10">
    <div>
      <h1 class="text-4xl font-bold">Yönetim Paneli 👋</h1>

      <p class="text-base-content/60 mt-2 text-lg">
        {{ greeting }},

        <span class="font-semibold text-primary">
          {{ auth.profile?.full_name }}
        </span>
      </p>

      <p class="text-base text-base-content/50 mt-1">
        {{ currentDate }}
      </p>
    </div>
  </div>
</template>
