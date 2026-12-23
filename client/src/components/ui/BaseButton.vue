<script setup>
defineProps({
  loading: Boolean,
  disabled: Boolean,
  type: {
    type: String,
    default: "button",
  },
  variant: {
    type: String,
    default: "primary",
  },
});
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="btn btn-modern"
    :class="`btn-${variant}`"
  >
    <span
      v-if="loading"
      class="loading loading-spinner loading-sm"
    ></span>

    <slot />
  </button>
</template>