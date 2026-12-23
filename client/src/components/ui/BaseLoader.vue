<script setup>
defineProps({
  text: {
    type: String,
    default: "Yükleniyor...",
  },
});
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16">
    <span class="loading loading-spinner loading-lg text-primary"></span>

    <p class="mt-5 text-base-content/60">
      {{ text }}
    </p>
  </div>
</template>