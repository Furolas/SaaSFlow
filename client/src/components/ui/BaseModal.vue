<script setup>
defineProps({
  open: Boolean,
  title: String,
  width: {
    type: String,
    default: "max-w-2xl",
  },
});

const emit = defineEmits(["close"]);
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      >
        <div class="card bg-base-100 shadow-2xl w-full" :class="width">
          <div class="card-body">
            <!-- HEADER -->

            <div class="flex items-center justify-between mb-5">
              <h2 class="text-xl font-bold">
                {{ title }}
              </h2>

              <button
                class="btn btn-circle btn-sm btn-ghost"
                @click="emit('close')"
              >
                ✕
              </button>
            </div>

            <!-- CONTENT -->

            <div>
              <slot />
            </div>

            <div class="divider my-6"></div>

            <div class="flex justify-end gap-3">
              <slot name="footer" />
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
