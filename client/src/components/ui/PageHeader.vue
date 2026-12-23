<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
    default: "",
  },

  icon: {
    type: [Object, Function],
    default: null,
  },
});
</script>

<template>
  <div
    class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex items-start gap-3">
      <div
        v-if="icon"
        class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <component :is="icon" class="h-5 w-5" :stroke-width="2" />
      </div>

      <div>
        <h1 class="text-3xl font-bold tracking-tight text-base-content">
          {{ title }}
        </h1>

        <p v-if="description" class="mt-1 text-sm text-base-content/55">
          {{ description }}
        </p>
      </div>
    </div>

    <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
