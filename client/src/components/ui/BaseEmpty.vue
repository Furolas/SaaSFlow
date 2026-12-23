<script setup>
defineProps({
  title: {
    type: String,
    default: "Veri Bulunamadı",
  },

  description: {
    type: String,
    default: "Henüz burada gösterilecek bir içerik bulunmuyor.",
  },

  buttonText: {
    type: String,
    default: "",
  },
});

defineEmits(["action"]);
</script>

<template>
  <div
    class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-base-300 bg-base-100 py-14 px-8 text-center"
  >
    <div
      class="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary"
    >
      📂
    </div>

    <h2 class="mt-6 text-xl font-semibold">
      {{ title }}
    </h2>

    <p class="mt-2 max-w-md text-base-content/60">
      {{ description }}
    </p>

    <button
      v-if="buttonText"
      class="btn btn-primary btn-modern mt-8"
      @click="$emit('action')"
    >
      {{ buttonText }}
    </button>
  </div>
</template>