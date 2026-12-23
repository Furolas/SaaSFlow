<script setup>
const model = defineModel();

defineProps({
  label: String,
  placeholder: String,
  rows: {
    type: Number,
    default: 4,
  },
  disabled: Boolean,
});
</script>

<template>
  <div class="form-control w-full">
    <label
      v-if="label"
      class="label"
    >
      <span class="label-text font-medium">
        {{ label }}
      </span>
    </label>

    <textarea
      v-model="model"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      class="textarea textarea-bordered textarea-modern w-full"
    />
  </div>
</template>