<script setup>
defineProps({
  color: {
    type: String,
    default: "primary",
  },
});
</script>

<template>
  <span
    class="badge"
    :class="`badge-${color}`"
  >
    <slot />
  </span>
</template>