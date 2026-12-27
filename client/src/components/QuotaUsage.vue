<script setup>
import AppIcon from './AppIcon.vue'
defineProps({ quota: Object })
</script>
<template>
  <div class="panel quota-panel">
    <div class="panel-title">
      <h2>Quota usage</h2>
      <AppIcon name="layers" />
    </div>
    <div class="quota" v-for="(limit, key) in quota" :key="key">
      <label :for="'quota-' + key">{{ key }}</label><progress
        :id="'quota-' + key"
        :value="limit.used"
        :max="limit.max"
      ></progress
      ><span>{{ limit.used }} / {{ limit.max }}</span>
    </div>
  </div>
</template>
