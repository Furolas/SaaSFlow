<script setup>
defineProps({
  title: String,

  value: [String, Number],

  change: {
    type: String,
    default: "",
  },

  icon: {
    type: String,
    default: "📊",
  },

  positive: {
    type: Boolean,
    default: true,
  },
});
</script>

<template>
  <div
    class="card card-modern bg-base-100 border border-base-300 shadow-md hover:shadow-xl"
  >
    <div class="card-body">

      <div class="flex justify-between items-start">

        <div>

          <p class="text-sm text-base-content/60">
            {{ title }}
          </p>

          <h2 class="text-4xl font-bold mt-2">
            {{ value }}
          </h2>

          <div
            v-if="change"
            class="mt-4"
          >
            <span
              class="badge"
              :class="positive ? 'badge-success' : 'badge-error'"
            >
              {{ change }}
            </span>
          </div>

        </div>

        <div
          class="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl"
        >
          {{ icon }}
        </div>

      </div>

    </div>
  </div>
</template>