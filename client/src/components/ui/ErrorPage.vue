<script setup>
defineProps({
  code: {
    type: String,
    default: "404",
  },

  title: {
    type: String,
    default: "Sayfa Bulunamadı",
  },

  description: {
    type: String,
    default: "Aradığın sayfa mevcut değil.",
  },
});
</script>

<template>
  <div
    class="min-h-[70vh] flex flex-col items-center justify-center text-center"
  >
    <h1 class="text-8xl font-black text-primary">
      {{ code }}
    </h1>

    <h2 class="text-3xl font-bold mt-6">
      {{ title }}
    </h2>

    <p class="mt-3 text-base-content/60 max-w-lg">
      {{ description }}
    </p>

    <RouterLink
      to="/dashboard"
      class="btn btn-primary mt-8"
    >
      Dashboard'a Dön
    </RouterLink>
  </div>
</template>