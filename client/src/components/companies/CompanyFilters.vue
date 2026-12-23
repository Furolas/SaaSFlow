<script setup>
import { computed } from "vue";

import {
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/vue";

import { Search, SlidersHorizontal, ChevronDown, Check } from "lucide-vue-next";

const props = defineProps({
  search: {
    type: String,
    default: "",
  },

  status: {
    type: String,
    default: "",
  },

  pageSize: {
    type: Number,
    default: 10,
  },
});

const emit = defineEmits(["update:search", "update:status", "update:pageSize"]);

const statuses = [
  { label: "Tüm Durumlar", value: "" },
  { label: "Aktif", value: "active" },
  { label: "Pasif", value: "inactive" },
];

const pageSizes = [
  { label: "10 / sayfa", value: 10 },
  { label: "25 / sayfa", value: 25 },
  { label: "50 / sayfa", value: 50 },
];

const selectedStatus = computed({
  get() {
    return statuses.find((item) => item.value === props.status) || statuses[0];
  },

  set(item) {
    emit("update:status", item.value);
  },
});

const selectedPageSize = computed({
  get() {
    return (
      pageSizes.find((item) => item.value === props.pageSize) || pageSizes[0]
    );
  },

  set(item) {
    emit("update:pageSize", item.value);
  },
});

const updateSearch = (event) => {
  emit("update:search", event.target.value);
};
</script>
<template>
  <div
    class="mb-6 flex flex-col gap-3 rounded-2xl border border-base-300/80 bg-base-100 p-4 shadow-sm lg:flex-row lg:items-center"
  >
    <!-- Arama -->
    <label
      class="input input-bordered flex h-10 w-full items-center gap-2 rounded-xl border-base-300 bg-base-100 transition-all duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 lg:w-80"
    >
      <Search
        :size="17"
        :stroke-width="2"
        class="shrink-0 text-base-content/40"
      />

      <input
        type="text"
        class="grow bg-transparent text-sm placeholder:text-base-content/35"
        placeholder="Firma ara..."
        :value="search"
        @input="updateSearch"
      />
    </label>

    <!-- Sağ filtre grubu -->
    <div
      class="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:ml-auto lg:w-auto"
    >
      <!-- Filtre ikonu -->
      <div
        class="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-base-300/70 bg-base-200/40 text-base-content/45 lg:flex"
      >
        <SlidersHorizontal :size="17" />
      </div>

      <!-- Durum -->
      <Listbox v-model="selectedStatus" v-slot="{ open }">
        <div class="relative w-full sm:w-44">
          <ListboxButton
            class="flex h-10 w-full items-center justify-between rounded-xl border border-base-300 bg-base-100 px-3 text-left text-sm transition-all duration-200 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
          >
            <span class="truncate">
              {{ selectedStatus.label }}
            </span>

            <ChevronDown
              :size="16"
              class="text-base-content/45 transition-transform duration-200"
              :class="{ 'rotate-180': open }"
            />
          </ListboxButton>

          <transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 -translate-y-1 scale-[0.98]"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 -translate-y-1 scale-[0.98]"
          >
            <ListboxOptions
              class="absolute z-50 mt-2 w-full rounded-xl border border-base-300/80 bg-base-100 p-1.5 shadow-xl focus:outline-none"
            >
              <ListboxOption
                v-for="item in statuses"
                :key="item.value"
                :value="item"
                v-slot="{ active, selected }"
              >
                <li
                  class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors duration-150"
                  :class="active ? 'bg-base-200/70' : ''"
                >
                  <span>
                    {{ item.label }}
                  </span>

                  <Check v-if="selected" :size="15" class="text-primary" />
                </li>
              </ListboxOption>
            </ListboxOptions>
          </transition>
        </div>
      </Listbox>

      <!-- Sayfa başına -->
      <Listbox v-model="selectedPageSize" v-slot="{ open }">
        <div class="relative w-full sm:w-40">
          <ListboxButton
            class="flex h-10 w-full items-center justify-between rounded-xl border border-base-300 bg-base-100 px-3 text-left text-sm transition-all duration-200 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
          >
            <span class="truncate">
              {{ selectedPageSize.label }}
            </span>

            <ChevronDown
              :size="16"
              class="text-base-content/45 transition-transform duration-200"
              :class="{ 'rotate-180': open }"
            />
          </ListboxButton>

          <transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 -translate-y-1 scale-[0.98]"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 -translate-y-1 scale-[0.98]"
          >
            <ListboxOptions
              class="absolute z-50 mt-2 w-full rounded-xl border border-base-300/80 bg-base-100 p-1.5 shadow-xl focus:outline-none"
            >
              <ListboxOption
                v-for="size in pageSizes"
                :key="size.value"
                :value="size"
                v-slot="{ active, selected }"
              >
                <li
                  class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors duration-150"
                  :class="active ? 'bg-base-200/70' : ''"
                >
                  <span>
                    {{ size.label }}
                  </span>

                  <Check v-if="selected" :size="15" class="text-primary" />
                </li>
              </ListboxOption>
            </ListboxOptions>
          </transition>
        </div>
      </Listbox>
    </div>
  </div>
</template>
