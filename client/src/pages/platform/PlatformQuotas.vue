<script setup>
import { computed, onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import platformService from "@/services/platform.service";

const toast = useToast();

const loading = ref(true);
const quotas = ref([]);

const loadQuotas = async () => {
  loading.value = true;

  try {
    const response = await platformService.getQuotas();

    quotas.value = response.data ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Kota bilgileri alınamadı.");
  } finally {
    loading.value = false;
  }
};

const percentage = (used, limit) => {
  if (limit === null || limit === undefined) {
    return 0;
  }

  if (limit === 0) {
    return used > 0 ? 100 : 0;
  }

  return Math.min(Math.round((used / limit) * 100), 100);
};

const formatLimit = (limit) => {
  return limit === null || limit === undefined ? "Sınırsız" : limit;
};

const quotaClass = (used, limit) => {
  if (limit === null || limit === undefined) {
    return "progress-success";
  }

  const percent = percentage(used, limit);

  if (percent >= 100) {
    return "progress-error";
  }

  if (percent >= 80) {
    return "progress-warning";
  }

  return "progress-primary";
};

onMounted(loadQuotas);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <div>
        <h1 class="text-3xl font-bold">Kotalar</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Şirketlerin plan limitlerini ve mevcut kullanımlarını takip edin.
        </p>
      </div>

      <div v-if="loading" class="flex min-h-64 items-center justify-center">
        <span class="loading loading-spinner loading-lg" />
      </div>

      <div v-else class="grid gap-6 xl:grid-cols-2">
        <div
          v-for="item in quotas"
          :key="item.company.id"
          class="card border border-base-300 bg-base-100 shadow-sm"
        >
          <div class="card-body">
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="card-title">
                  {{ item.company.name }}
                </h2>

                <p class="text-sm text-base-content/50">
                  {{ item.company.email }}
                </p>
              </div>

              <span v-if="item.plan" class="badge badge-primary">
                {{ item.plan.name }}
              </span>

              <span v-else class="badge badge-ghost"> Plan Yok </span>
            </div>

            <div v-if="item.plan" class="mt-6 space-y-5">
              <div>
                <div class="mb-2 flex justify-between text-sm">
                  <span>Çalışan</span>

                  <span class="font-semibold">
                    {{ item.usage.users }}
                    /
                    {{ formatLimit(item.limits.users) }}
                  </span>
                </div>

                <progress
                  class="progress w-full"
                  :class="quotaClass(item.usage.users, item.limits.users)"
                  :value="percentage(item.usage.users, item.limits.users)"
                  max="100"
                />
              </div>

              <div>
                <div class="mb-2 flex justify-between text-sm">
                  <span>Takım</span>

                  <span class="font-semibold">
                    {{ item.usage.teams }}
                    /
                    {{ formatLimit(item.limits.teams) }}
                  </span>
                </div>

                <progress
                  class="progress w-full"
                  :class="quotaClass(item.usage.teams, item.limits.teams)"
                  :value="percentage(item.usage.teams, item.limits.teams)"
                  max="100"
                />
              </div>

              <div>
                <div class="mb-2 flex justify-between text-sm">
                  <span>Müşteri</span>

                  <span class="font-semibold">
                    {{ item.usage.customers }}
                    /
                    {{ formatLimit(item.limits.customers) }}
                  </span>
                </div>

                <progress
                  class="progress w-full"
                  :class="
                    quotaClass(item.usage.customers, item.limits.customers)
                  "
                  :value="
                    percentage(item.usage.customers, item.limits.customers)
                  "
                  max="100"
                />
              </div>

              <div>
                <div class="mb-2 flex justify-between text-sm">
                  <span>Lead</span>

                  <span class="font-semibold">
                    {{ item.usage.leads }}
                    /
                    {{ formatLimit(item.limits.leads) }}
                  </span>
                </div>

                <progress
                  class="progress w-full"
                  :class="quotaClass(item.usage.leads, item.limits.leads)"
                  :value="percentage(item.usage.leads, item.limits.leads)"
                  max="100"
                />
              </div>
            </div>

            <div
              v-else
              class="mt-6 rounded-xl bg-base-200 p-5 text-sm text-base-content/60"
            >
              Bu şirkete henüz aktif bir abonelik planı atanmadı.
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
