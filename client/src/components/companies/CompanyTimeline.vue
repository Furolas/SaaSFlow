<script setup>
import { Building2, FileText, Phone, UserPlus } from "lucide-vue-next";

const activities = [
  {
    id: 1,
    icon: UserPlus,
    title: "Yeni Lead oluşturuldu",
    time: "5 dakika önce",
    color: "text-success",
  },
  {
    id: 2,
    icon: Phone,
    title: "Müşteri arandı",
    time: "1 saat önce",
    color: "text-primary",
  },
  {
    id: 3,
    icon: FileText,
    title: "Not eklendi",
    time: "Dün",
    color: "text-warning",
  },
  {
    id: 4,
    icon: Building2,
    title: "Firma güncellendi",
    time: "2 gün önce",
    color: "text-info",
  },
];
</script>

<template>
  <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
    <div class="card-body">
      <h2 class="card-title">Son Aktiviteler</h2>

      <div class="divider my-2"></div>

      <div class="space-y-5">
        <div
          v-for="activity in activities"
          :key="activity.id"
          class="flex gap-4"
        >
          <div
            class="w-10 h-10 rounded-xl bg-base-200 flex items-center justify-center shrink-0"
          >
            <component :is="activity.icon" :class="activity.color" :size="18" />
          </div>

          <div class="flex-1">
            <div class="font-medium">
              {{ activity.title }}
            </div>

            <div class="text-sm opacity-60 mt-1">
              {{ activity.time }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
