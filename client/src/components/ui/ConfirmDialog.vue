<script setup>
import BaseModal from "./BaseModal.vue";
import BaseButton from "./BaseButton.vue";

defineProps({
  open: Boolean,

  title: {
    type: String,
    default: "Onay",
  },

  message: {
    type: String,
    default: "Bu işlemi yapmak istediğine emin misin?",
  },

  confirmText: {
    type: String,
    default: "Evet",
  },

  cancelText: {
    type: String,
    default: "Vazgeç",
  },

  danger: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["confirm", "cancel"]);
</script>

<template>
  <BaseModal
    :open="open"
    :title="title"
    width="max-w-md"
    @close="emit('cancel')"
  >
    <div class="flex flex-col items-center text-center py-4">
      <div
        class="w-20 h-20 rounded-full bg-error/10 text-error flex items-center justify-center text-5xl"
      >
        ⚠️
      </div>

      <p class="mt-6 text-base-content/70">
        {{ message }}
      </p>
    </div>

    <template #footer>
      <BaseButton variant="ghost" @click="emit('cancel')">
        {{ cancelText }}
      </BaseButton>

      <BaseButton
        :variant="danger ? 'error' : 'primary'"
        @click="emit('confirm')"
      >
        {{ confirmText }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
