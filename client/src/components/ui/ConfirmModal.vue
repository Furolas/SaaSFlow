<script setup>
import { TriangleAlert } from "lucide-vue-next";

const props = defineProps({
  open: Boolean,
  title: String,
  description: String,
});
const emit = defineEmits(["update:open", "confirm"]);

const close = () => {
  emit("update:open", false);
};

const confirm = () => {
  emit("confirm");
  close();
};
</script>

<template>
  <dialog class="modal" :class="{ 'modal-open': open }">
    <div class="modal-box max-w-md">
      <div class="flex justify-center mb-5">
        <div
          class="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center"
        >
          <TriangleAlert class="w-8 h-8 text-error" />
        </div>
      </div>

      <h3 class="font-bold text-2xl text-center">
        {{ title }}
      </h3>

      <p class="py-4 text-center text-base-content/70">
        {{ description }}
      </p>

      <div class="modal-action justify-center gap-3">
        <button
          class="btn btn-outline border-base-content/20 hover:bg-base-200 min-w-28"
          @click="close"
        >
          Vazgeç
        </button>

        <button class="btn btn-error min-w-28" @click="confirm">Sil</button>
      </div>
    </div>

    <form method="dialog" class="modal-backdrop" @click="close">
      <button>Kapat</button>
    </form>
  </dialog>
</template>
