<script setup>
defineProps({
  title: String,
  value: [String, Number],
  subtitle: String,
  icon: Object,
});
</script>

<template>
  <div class="card bg-base-100 shadow-sm border border-base-300">
    <div class="card-body">

      <div class="flex justify-between items-center">

        <div>

          <p class="text-sm opacity-60">
            {{ title }}
          </p>

          <h2 class="text-3xl font-bold mt-2">
            {{ value }}
          </h2>

          <p class="text-xs mt-2 opacity-60">
            {{ subtitle }}
          </p>

        </div>

        <div class="bg-primary/10 p-3 rounded-xl">
          <component
            :is="icon"
            class="w-6 h-6 text-primary"
          />
        </div>

      </div>

    </div>
  </div>
</template>