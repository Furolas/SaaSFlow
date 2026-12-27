<script setup>
defineProps({ value: String })
</script>
<template>
  <span class="badge" :class="value?.toLowerCase()">{{ value }}</span>
</template>
