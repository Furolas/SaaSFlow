<script setup>
import { computed } from "vue";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/vue";

const props = defineProps({
  modelValue: {
    type: [String, Number, Object],
    default: null,
  },

  options: {
    type: Array,
    default: () => [],
  },

  label: {
    type: String,
    default: "",
  },

  placeholder: {
    type: String,
    default: "Seçiniz",
  },
});

const emit = defineEmits(["update:modelValue"]);

const selected = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const selectedOption = computed(() =>
  props.options.find((o) => o.value === selected.value),
);
</script>

<template>
  <div class="w-full">
    <label
      v-if="label"
      class="label"
    >
      <span class="label-text">{{ label }}</span>
    </label>

    <Listbox v-model="selected">
      <div class="relative">

        <ListboxButton
          class="btn btn-outline w-full justify-between"
        >
          <span>
            {{ selectedOption?.label || placeholder }}
          </span>

          <span>⌄</span>
        </ListboxButton>

        <transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <ListboxOptions
            class="absolute z-50 mt-2 w-full rounded-box bg-base-100 shadow-xl border border-base-300 p-2"
          >
            <ListboxOption
              v-for="option in options"
              :key="option.value"
              :value="option.value"
              v-slot="{ active, selected }"
            >
              <li
                class="list-none cursor-pointer rounded-lg px-4 py-2 transition"
                :class="[
                  active && 'bg-primary text-primary-content',
                  selected && 'font-semibold'
                ]"
              >
                {{ option.label }}
              </li>
            </ListboxOption>
          </ListboxOptions>
        </transition>

      </div>
    </Listbox>
  </div>
</template>