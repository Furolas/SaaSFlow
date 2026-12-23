<script setup>
const model = defineModel()

defineProps({
  label: String,
  placeholder: String,
  type: {
    type: String,
    default: "text",
  },
  disabled: Boolean,
  required: Boolean,
})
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

    <input
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      class="input input-bordered input-modern w-full"
    />
  </div>
</template>