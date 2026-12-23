<script setup>
import { computed, onMounted, ref } from "vue";
import VueApexCharts from "vue3-apexcharts";
import { useToast } from "vue-toastification";

import platformService from "@/services/platform.service";

const toast = useToast();

const loading = ref(true);
const activityLoading = ref(true);

const stats = ref({});
const activity = ref({
  labels: [],
  series: {
    companies: [],
    users: [],
    customers: [],
    leads: [],
  },
});

const selectedDays = ref(30);

const loadDashboard = async () => {
  loading.value = true;

  try {
    const response = await platformService.getDashboard();

    stats.value = response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Platform dashboard bilgileri alınamadı.",
    );
  } finally {
    loading.value = false;
  }
};

const loadActivity = async () => {
  activityLoading.value = true;

  try {
    const response = await platformService.getDashboardActivity(
      selectedDays.value,
    );

    activity.value = response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Platform aktivite grafiği alınamadı.",
    );
  } finally {
    activityLoading.value = false;
  }
};

const changeRange = async (days) => {
  if (selectedDays.value === days) {
    return;
  }

  selectedDays.value = days;

  await loadActivity();
};

const chartSeries = computed(() => [
  {
    name: "Şirketler",
    data: activity.value.series?.companies || [],
  },
  {
    name: "Çalışanlar",
    data: activity.value.series?.users || [],
  },
  {
    name: "Müşteriler",
    data: activity.value.series?.customers || [],
  },
  {
    name: "Leadler",
    data: activity.value.series?.leads || [],
  },
  {
    name: "Takımlar",
    data: activity.value.series?.teams ?? [],
  },
]);

const chartOptions = computed(() => ({
  chart: {
    type: "line",

    toolbar: {
      show: false,
    },

    zoom: {
      enabled: false,
    },

    fontFamily: "inherit",
    background: "transparent",

    redrawOnParentResize: true,
    redrawOnWindowResize: true,

    animations: {
      enabled: false,
    },
  },

  colors: ["#22c55e", "#3b82f6", "#a855f7", "#f97316", "#06b6d4"],

  stroke: {
    curve: "smooth",
    width: 3,
  },

  markers: {
    size: 4,
    strokeWidth: 0,
    hover: {
      size: 6,
    },
  },

  dataLabels: {
    enabled: false,
  },

  grid: {
    borderColor: "rgba(148, 163, 184, 0.18)",
    strokeDashArray: 4,
  },

  xaxis: {
    categories: activity.value.labels || [],

    labels: {
      style: {
        colors: "#94a3b8",
        fontSize: "11px",
      },

      rotate: -45,
      rotateAlways: selectedDays.value >= 30,
    },

    axisBorder: {
      show: false,
    },

    axisTicks: {
      show: false,
    },
  },

  yaxis: {
    min: 0,

    forceNiceScale: true,

    labels: {
      formatter(value) {
        return Math.round(value);
      },

      style: {
        colors: "#94a3b8",
      },
    },
  },

  legend: {
    position: "top",
    horizontalAlign: "left",

    labels: {
      colors: "#94a3b8",
    },
  },

  tooltip: {
    shared: true,
    intersect: false,

    y: {
      formatter(value) {
        return `${value} kayıt`;
      },
    },
  },

  responsive: [
    {
      breakpoint: 768,
      options: {
        chart: {
          height: 320,
        },

        legend: {
          position: "bottom",
        },
      },
    },
  ],
}));

const recentLoading = ref(true);

const recentData = ref({
  recent_companies: [],
  recent_audit: [],
});

const loadRecent = async () => {
  recentLoading.value = true;

  try {
    const response = await platformService.getDashboardRecent();

    recentData.value = response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Son platform hareketleri alınamadı.",
    );
  } finally {
    recentLoading.value = false;
  }
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("tr-TR");
};

const actionLabel = (action) => {
  const labels = {
    CREATE: "Oluşturma",
    UPDATE: "Güncelleme",
    DELETE: "Silme",
    ADD_MEMBER: "Üye Ekleme",
    REMOVE_MEMBER: "Üye Çıkarma",
  };

  return labels[action] || action;
};

const actionClass = (action) => {
  const classes = {
    CREATE: "badge-success",
    UPDATE: "badge-info",
    DELETE: "badge-error",
    ADD_MEMBER: "badge-primary",
    REMOVE_MEMBER: "badge-warning",
  };

  return classes[action] || "badge-ghost";
};

onMounted(async () => {
  await Promise.all([loadDashboard(), loadActivity(), loadRecent()]);
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">Platform Yönetim Paneli</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Platform genelindeki şirketleri ve kullanım hareketlerini takip edin.
        </p>
      </header>

      <div v-if="loading" class="flex min-h-40 items-center justify-center">
        <span class="loading loading-spinner loading-lg" />
      </div>

      <template v-else>
        <!-- KPI -->
        <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <div
            class="card border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div class="card-body">
              <h2 class="card-title text-base-content/60">Şirketler</h2>

              <p class="text-4xl font-bold">
                {{ stats.total_companies }}
              </p>
            </div>
          </div>

          <div
            class="card border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div class="card-body">
              <h2 class="card-title text-base-content/60">Çalışanlar</h2>

              <p class="text-4xl font-bold">
                {{ stats.total_users }}
              </p>
            </div>
          </div>

          <div
            class="card border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div class="card-body">
              <h2 class="card-title text-base-content/60">Müşteriler</h2>

              <p class="text-4xl font-bold">
                {{ stats.total_customers }}
              </p>
            </div>
          </div>

          <div
            class="card border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div class="card-body">
              <h2 class="card-title text-base-content/60">
                Potansiyel Müşteriler
              </h2>

              <p class="text-4xl font-bold">
                {{ stats.total_leads }}
              </p>
            </div>
          </div>

          <div
            class="card border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div class="card-body">
              <h2 class="card-title text-base-content/60">Takımlar</h2>

              <p class="text-4xl font-bold">
                {{ stats.total_teams }}
              </p>
            </div>
          </div>

          <div
            class="card border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
          >
            <div class="card-body">
              <h2 class="card-title text-base-content/60">Aktif Şirketler</h2>

              <p class="text-4xl font-bold">
                {{ stats.active_companies }}
              </p>
            </div>
          </div>
        </div>

        <!-- ACTIVITY CHART -->
        <div
          class="card min-w-0 overflow-hidden border border-base-300 bg-base-100 shadow-sm"
        >
          <div class="card-body min-w-0">
            <div
              class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <h2 class="card-title text-xl">Platform Aktivitesi</h2>

                <p class="mt-1 text-sm text-base-content/60">
                  Gün bazında platforma eklenen yeni kayıtlar.
                </p>
              </div>

              <div class="join">
                <button
                  type="button"
                  class="btn btn-sm join-item"
                  :class="{
                    'btn-primary': selectedDays === 7,
                  }"
                  @click="changeRange(7)"
                >
                  7 Gün
                </button>

                <button
                  type="button"
                  class="btn btn-sm join-item"
                  :class="{
                    'btn-primary': selectedDays === 30,
                  }"
                  @click="changeRange(30)"
                >
                  30 Gün
                </button>

                <button
                  type="button"
                  class="btn btn-sm join-item"
                  :class="{
                    'btn-primary': selectedDays === 90,
                  }"
                  @click="changeRange(90)"
                >
                  90 Gün
                </button>
              </div>
            </div>

            <div
              v-if="activityLoading"
              class="flex h-[380px] items-center justify-center"
            >
              <span class="loading loading-spinner loading-lg" />
            </div>

            <div v-else class="min-w-0 w-full overflow-hidden">
              <VueApexCharts
                type="line"
                height="380"
                width="100%"
                :options="chartOptions"
                :series="chartSeries"
              />
            </div>
          </div>
        </div>
        <!-- RECENT DATA -->
        <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <!-- SON ŞİRKETLER -->
          <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
              <div class="flex items-center justify-between">
                <div>
                  <h2 class="card-title">Son Eklenen Şirketler</h2>

                  <p class="text-sm text-base-content/60">
                    Platforma en son katılan tenant şirketler.
                  </p>
                </div>

                <RouterLink
                  to="/platform/companies"
                  class="btn btn-sm btn-ghost"
                >
                  Tümünü Gör
                </RouterLink>
              </div>

              <div
                v-if="recentLoading"
                class="flex min-h-48 items-center justify-center"
              >
                <span class="loading loading-spinner" />
              </div>

              <div
                v-else-if="recentData.recent_companies.length"
                class="mt-4 divide-y divide-base-300"
              >
                <div
                  v-for="company in recentData.recent_companies"
                  :key="company.id"
                  class="flex items-center justify-between gap-4 py-4"
                >
                  <div class="min-w-0">
                    <RouterLink
                      :to="`/platform/companies/${company.id}`"
                      class="truncate font-semibold hover:text-primary"
                    >
                      {{ company.name }}
                    </RouterLink>

                    <p class="mt-1 text-xs text-base-content/50">
                      {{ formatDate(company.created_at) }}
                    </p>
                  </div>

                  <div class="flex shrink-0 items-center gap-2">
                    <span class="badge badge-outline">
                      {{ company.plan }}
                    </span>

                    <span
                      class="badge"
                      :class="
                        company.status === 'active'
                          ? 'badge-success'
                          : 'badge-ghost'
                      "
                    >
                      {{
                        company.status === "active" ? "Aktif" : company.status
                      }}
                    </span>
                  </div>
                </div>
              </div>

              <div v-else class="py-10 text-center text-base-content/50">
                Henüz şirket bulunmuyor.
              </div>
            </div>
          </div>

          <!-- SON AUDIT -->
          <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
              <div>
                <h2 class="card-title">Son Audit Hareketleri</h2>

                <p class="text-sm text-base-content/60">
                  Platform genelindeki son sistem işlemleri.
                </p>
              </div>

              <div
                v-if="recentLoading"
                class="flex min-h-48 items-center justify-center"
              >
                <span class="loading loading-spinner" />
              </div>

              <div
                v-else-if="recentData.recent_audit.length"
                class="mt-4 divide-y divide-base-300"
              >
                <div
                  v-for="log in recentData.recent_audit"
                  :key="log.id"
                  class="flex items-start justify-between gap-4 py-4"
                >
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span
                        class="badge badge-sm"
                        :class="actionClass(log.action)"
                      >
                        {{ actionLabel(log.action) }}
                      </span>

                      <span class="text-xs font-semibold text-base-content/70">
                        {{ log.entity }}
                      </span>
                    </div>

                    <p class="mt-2 font-medium">
                      {{
                        log.metadata?.message ||
                        `${log.entity} işlemi gerçekleştirildi.`
                      }}
                    </p>

                    <p class="mt-1 truncate text-xs text-base-content/50">
                      {{ log.company?.name || "-" }}
                      ·
                      {{ log.profile?.full_name || log.profile?.email || "-" }}
                    </p>
                  </div>

                  <span
                    class="shrink-0 whitespace-nowrap text-xs text-base-content/50"
                  >
                    {{ formatDate(log.created_at) }}
                  </span>
                </div>
              </div>

              <div v-else class="py-10 text-center text-base-content/50">
                Audit hareketi bulunmuyor.
              </div>
            </div>
          </div>
        </div>
      </template>
    </section>
  </div>
</template>
