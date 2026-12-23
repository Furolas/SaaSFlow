<script setup>
defineProps({
  title: String,
  subtitle: String,
});
</script>

<template>
  <div
    class="card card-modern bg-base-100 border border-base-300"
  >
    <div class="card-body">

      <div
        v-if="title"
        class="mb-5"
      >
        <h2
          class="text-lg font-semibold border-l-4 border-primary pl-3"
        >
          {{ title }}
        </h2>

        <p
          v-if="subtitle"
          class="text-sm text-base-content/60 mt-2 ml-4"
        >
          {{ subtitle }}
        </p>
      </div>

      <slot />

    </div>
  </div>
</template>