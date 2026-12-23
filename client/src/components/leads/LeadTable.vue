<script setup>
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-vue-next";

defineProps({
  leads: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  sort: String,
  order: String,
});

const emit = defineEmits(["sort", "detail"]);

const badgeClass = (status) => {
  switch (status) {
    case "new":
      return "badge-primary";
    case "contacted":
      return "badge-warning";
    case "proposal":
      return "badge-info";
    case "won":
      return "badge-success";
    case "lost":
      return "badge-error";
    default:
      return "badge-ghost";
  }
};

const badgeLabel = (status) => {
  switch (status) {
    case "new":
      return "Yeni";
    case "contacted":
      return "İletişime Geçildi";
    case "proposal":
      return "Teklif";
    case "won":
      return "Kazanıldı";
    case "lost":
      return "Kaybedildi";
    default:
      return status;
  }
};

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("tr-TR");

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("tr-TR");
};
</script>

<template>
  <div class="overflow-x-auto">
    <table class="table">
      <thead>
        <tr>
          <th>Müşteri</th>

          <th
            class="cursor-pointer hover:text-primary"
            @click="emit('sort', 'status')"
          >
            <div class="flex items-center gap-1">
              Durum

              <ArrowUpDown
                v-if="sort !== 'status'"
                class="w-4 h-4 opacity-40"
              />

              <ArrowUp
                v-else-if="order === 'asc'"
                class="w-4 h-4 text-primary"
              />

              <ArrowDown
                v-else
                class="w-4 h-4 text-primary"
              />
            </div>
          </th>

          <th>Kaynak</th>

          <th
            class="cursor-pointer hover:text-primary"
            @click="emit('sort', 'estimated_value')"
          >
            <div class="flex items-center gap-1">
              Tahmini Tutar

              <ArrowUpDown
                v-if="sort !== 'estimated_value'"
                class="w-4 h-4 opacity-40"
              />

              <ArrowUp
                v-else-if="order === 'asc'"
                class="w-4 h-4 text-primary"
              />

              <ArrowDown
                v-else
                class="w-4 h-4 text-primary"
              />
            </div>
          </th>

          <th
            class="cursor-pointer hover:text-primary"
            @click="emit('sort', 'expected_close_date')"
          >
            <div class="flex items-center gap-1">
              Beklenen Kapanış

              <ArrowUpDown
                v-if="sort !== 'expected_close_date'"
                class="w-4 h-4 opacity-40"
              />

              <ArrowUp
                v-else-if="order === 'asc'"
                class="w-4 h-4 text-primary"
              />

              <ArrowDown
                v-else
                class="w-4 h-4 text-primary"
              />
            </div>
          </th>

          <th class="text-center">
            İşlemler
          </th>
        </tr>
      </thead>

      <tbody>
        <tr v-if="loading">
          <td colspan="6" class="text-center py-10">
            <span class="loading loading-spinner loading-lg"></span>
          </td>
        </tr>

        <tr v-else-if="!leads.length">
          <td colspan="6" class="text-center py-10 text-base-content/50">
            Henüz lead bulunmuyor.
          </td>
        </tr>

        <tr
          v-else
          v-for="lead in leads"
          :key="lead.id"
        >
          <td>
            {{ lead.customer?.full_name || "-" }}
          </td>

          <td>
            <div
              class="badge"
              :class="badgeClass(lead.status)"
            >
              {{ badgeLabel(lead.status) }}
            </div>
          </td>

          <td>
            {{ lead.source || "-" }}
          </td>

          <td>
            ₺{{ formatMoney(lead.estimated_value) }}
          </td>

          <td>
            {{ formatDate(lead.expected_close_date) }}
          </td>

          <td class="text-center">
            <button
              class="btn btn-sm btn-outline"
              @click="emit('detail', lead.id)"
            >
              Görüntüle
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>