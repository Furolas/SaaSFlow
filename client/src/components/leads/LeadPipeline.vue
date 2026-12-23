<script setup>
import { Users, ChartNoAxesColumn, Trophy, CircleX } from "lucide-vue-next";
import { computed } from "vue";
import LeadColumn from "./LeadColumn.vue";

const props = defineProps({
  leads: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["move"]);

const handleMove = (payload) => {
  emit("move", payload);
};

const groups = computed(() => ({
  new: props.leads.filter((l) => l.status === "new"),
  contacted: props.leads.filter((l) => l.status === "contacted"),
  proposal: props.leads.filter((l) => l.status === "proposal"),
  won: props.leads.filter((l) => l.status === "won"),
  lost: props.leads.filter((l) => l.status === "lost"),
}));

const stats = computed(() => {
  return {
    total: props.leads.length,

    value: props.leads.reduce((sum, lead) => {
      return sum + Number(lead.estimated_value || 0);
    }, 0),

    won: props.leads.filter((l) => l.status === "won").length,

    lost: props.leads.filter((l) => l.status === "lost").length,
  };
});
</script>

<template>
  <div class="grid grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
    <!-- Toplam Lead -->

    <div class="card bg-base-100 shadow-lg border border-base-300">
      <div class="card-body flex-row items-center gap-5">
        <div
          class="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center"
        >
          <Users class="w-8 h-8 text-primary" />
        </div>

        <div>
          <p class="text-sm opacity-60">Toplam Lead</p>

          <h2 class="text-4xl font-bold">
            {{ stats.total }}
          </h2>

          <p class="text-xs opacity-50">Tüm zamanlar</p>
        </div>
      </div>
    </div>

    <!-- Pipeline -->

    <div class="card bg-base-100 shadow-lg border border-base-300">
      <div class="card-body flex-row items-center gap-5">
        <div
          class="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center"
        >
          <ChartNoAxesColumn class="w-8 h-8 text-secondary" />
        </div>

        <div>
          <p class="text-sm opacity-60">Pipeline Değeri</p>

          <h2 class="text-4xl font-bold text-secondary">
            ₺{{ stats.value.toLocaleString("tr-TR") }}
          </h2>

          <p class="text-xs opacity-50">Toplam potansiyel</p>
        </div>
      </div>
    </div>

    <!-- Kazanılan -->

    <div class="card bg-base-100 shadow-lg border border-success">
      <div class="card-body flex-row items-center gap-5">
        <div
          class="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center"
        >
          <Trophy class="w-8 h-8 text-success" />
        </div>

        <div>
          <p class="text-sm opacity-60">Kazanılan</p>

          <h2 class="text-4xl font-bold text-success">
            {{ stats.won }}
          </h2>

          <p class="text-xs opacity-50">Toplam kazanılan</p>
        </div>
      </div>
    </div>

    <!-- Kaybedilen -->

    <div class="card bg-base-100 shadow-lg border border-error">
      <div class="card-body flex-row items-center gap-5">
        <div
          class="w-16 h-16 rounded-full bg-error/20 flex items-center justify-center"
        >
          <CircleX class="w-8 h-8 text-error" />
        </div>

        <div>
          <p class="text-sm opacity-60">Kaybedilen</p>

          <h2 class="text-4xl font-bold text-error">
            {{ stats.lost }}
          </h2>

          <p class="text-xs opacity-50">Toplam kaybedilen</p>
        </div>
      </div>
    </div>
  </div>
  <div class="grid grid-cols-5 gap-4 pb-5">
    <LeadColumn
      title="Yeni"
      status="new"
      :leads="groups.new"
      @move="handleMove"
    />

    <LeadColumn
      title="İletişime Geçildi"
      status="contacted"
      :leads="groups.contacted"
      @move="handleMove"
    />

    <LeadColumn
      title="Teklif"
      status="proposal"
      :leads="groups.proposal"
      @move="handleMove"
    />

    <LeadColumn
      title="Kazanıldı"
      status="won"
      :leads="groups.won"
      @move="handleMove"
    />

    <LeadColumn
      title="Kaybedildi"
      status="lost"
      :leads="groups.lost"
      @move="handleMove"
    />
  </div>
</template>
