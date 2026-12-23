<script setup>
import { computed } from "vue";
import draggable from "vuedraggable";
import LeadCard from "./LeadCard.vue";

const props = defineProps({
  title: String,
  status: String,
  leads: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["move"]);

const onChange = (event) => {
  if (!event.added) return;

  emit("move", {
    lead: event.added.element,
    status: props.status,
  });
};

const totalAmount = computed(() => {
  return props.leads.reduce((sum, lead) => {
    return sum + Number(lead.estimated_value || 0);
  }, 0);
});

const headerColor = computed(() => {
  switch (props.status) {
    case "new":
      return "bg-info text-info-content";

    case "contacted":
      return "bg-warning text-warning-content";

    case "proposal":
      return "bg-secondary text-secondary-content";

    case "won":
      return "bg-success text-success-content";

    case "lost":
      return "bg-error text-error-content";

    default:
      return "bg-base-300";
  }
});
</script>

<template>
  <div class="flex-1 min-w-[240px]">
    <div
      class="rounded-2xl shadow-md border border-base-300 overflow-hidden bg-base-100"
    >
      <!-- Header -->
      <div
        :class="headerColor"
        class="px-5 py-4 flex justify-between items-center"
      >
        <div>
          <h2 class="font-bold text-lg">
            {{ title }}
          </h2>

          <div class="text-xs opacity-80">{{ leads.length }} Lead</div>
        </div>

        <div class="text-right">
          <div class="text-xs opacity-80">Potansiyel</div>

          <div class="font-bold">
            ₺{{ totalAmount.toLocaleString("tr-TR") }}
          </div>
        </div>
      </div>

      <!-- Cards -->

      <draggable
        :list="leads"
        item-key="id"
        group="pipeline"
        animation="250"
        ghost-class="opacity-40"
        chosen-class="scale-105"
        drag-class="rotate-1"
        class="p-3 space-y-3 min-h-[600px] bg-base-200/30"
        @change="onChange"
      >
        <template #item="{ element }">
          <LeadCard :lead="element" />
        </template>
      </draggable>
    </div>
  </div>
</template>
