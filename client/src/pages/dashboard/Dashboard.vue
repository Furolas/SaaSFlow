<script setup>
import { ref, onMounted } from "vue";

import {
  getDashboard,
  getLeadStatusChart,
  getPipelineChart,
  getMonthlySalesChart,
} from "@/services/dashboard.service";

import {
  Users,
  Flame,
  CircleDollarSign,
  BadgeDollarSign,
  ChartNoAxesColumn,
  TrendingUp,
} from "lucide-vue-next";

import MonthlySalesChart from "@/components/dashboard/MonthlySalesChart.vue";
import DashboardHeader from "@/components/dashboard/DashboardHeader.vue";
import LeadStatusChart from "@/components/dashboard/LeadStatusChart.vue";
import PipelineChart from "@/components/dashboard/PipelineChart.vue";

const monthlySales = ref([]);

const dashboard = ref({
  stats: {
    totalCustomers: 0,
    totalLeads: 0,
    activeLeads: 0,
    wonLeads: 0,
    lostLeads: 0,
    estimatedPipelineValue: 0,
    wonSalesValue: 0,
    leadsThisMonth: 0,
    wonLeadsThisMonth: 0,
    conversionRate: 0,
  },

  recentCustomers: [],
  recentLeads: [],
});

const leadChart = ref({
  new: 0,
  contacted: 0,
  proposal: 0,
  won: 0,
  lost: 0,
});

const pipelineChart = ref({
  new: 0,
  contacted: 0,
  proposal: 0,
  won: 0,
  lost: 0,
});

const loading = ref(true);

const loadDashboard = async () => {
  try {
    const [dashboardData, chartData, pipelineData] = await Promise.all([
      getDashboard(),
      getLeadStatusChart(),
      getPipelineChart(),
    ]);

    leadChart.value = chartData;
    pipelineChart.value = pipelineData;

    dashboard.value = {
      stats: dashboardData.stats || {
        totalCustomers: 0,
        totalLeads: 0,
        activeLeads: 0,
        wonLeads: 0,
        lostLeads: 0,
        estimatedPipelineValue: 0,
        wonSalesValue: 0,
        leadsThisMonth: 0,
        wonLeadsThisMonth: 0,
        conversionRate: 0,
      },

      recentCustomers: dashboardData.recentCustomers || [],
      recentLeads: dashboardData.recentLeads || [],
    };
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const loadMonthlySales = async () => {
  try {
    monthlySales.value = await getMonthlySalesChart();

    console.log("MONTHLY SALES:", monthlySales.value);
  } catch (error) {
    console.error("Monthly sales load error:", error);
    monthlySales.value = [];
  }
};

onMounted(async () => {
  await Promise.all([loadDashboard(), loadMonthlySales()]);
});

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
</script>

<template>
  <div class="page-container">
    <DashboardHeader />

    <!-- Loading -->

    <div v-if="loading" class="flex justify-center py-24">
      <span class="loading loading-spinner loading-lg"></span>
    </div>

    <!-- Dashboard -->

    <template v-else>
      <!-- MAIN KPI CARDS -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <!-- Toplam Müşteri -->
        <div
          class="group rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <div class="p-5">
            <div class="flex items-start justify-between">
              <div>
                <p
                  class="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"
                >
                  Toplam Müşteri
                </p>

                <h2 class="mt-2 text-3xl font-bold tracking-tight">
                  {{ dashboard.stats.totalCustomers }}
                </h2>

                <p class="mt-2 text-sm text-base-content/50">
                  Sistemde kayıtlı müşteriler
                </p>
              </div>

              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10"
              >
                <Users class="w-5 h-5 text-primary" />
              </div>
            </div>
          </div>
        </div>

        <!-- Aktif Lead -->
        <div
          class="group rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <div class="p-5">
            <div class="flex items-start justify-between">
              <div>
                <p
                  class="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"
                >
                  Aktif Lead
                </p>

                <h2 class="mt-2 text-3xl font-bold tracking-tight">
                  {{ dashboard.stats.activeLeads }}
                </h2>

                <p class="mt-2 text-sm text-base-content/50">
                  Takip edilen fırsatlar
                </p>
              </div>

              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning/10"
              >
                <Flame class="w-5 h-5 text-warning" />
              </div>
            </div>
          </div>
        </div>

        <!-- Pipeline -->
        <div
          class="group rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <div class="p-5">
            <div class="flex items-start justify-between">
              <div>
                <p
                  class="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"
                >
                  Pipeline
                </p>

                <h2 class="mt-2 text-2xl font-bold tracking-tight xl:text-3xl">
                  ₺{{
                    Number(
                      dashboard.stats.estimatedPipelineValue || 0,
                    ).toLocaleString("tr-TR")
                  }}
                </h2>

                <p class="mt-2 text-sm text-base-content/50">
                  Açık fırsatların toplam değeri
                </p>
              </div>

              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10"
              >
                <CircleDollarSign class="w-5 h-5 text-primary" />
              </div>
            </div>
          </div>
        </div>

        <!-- Kazanılan Satış -->
        <div
          class="group rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <div class="p-5">
            <div class="flex items-start justify-between">
              <div>
                <p
                  class="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"
                >
                  Kazanılan Satış
                </p>

                <h2 class="mt-2 text-2xl font-bold tracking-tight xl:text-3xl">
                  ₺{{
                    Number(dashboard.stats.wonSalesValue || 0).toLocaleString(
                      "tr-TR",
                    )
                  }}
                </h2>

                <p class="mt-2 text-sm text-base-content/50">
                  Toplam kazanılan satış değeri
                </p>
              </div>

              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10"
              >
                <BadgeDollarSign class="w-5 h-5 text-success" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- COMPACT KPI CARDS -->
      <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mt-5">
        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 px-5 py-4 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <p class="text-xs font-semibold text-base-content/50">Toplam Lead</p>

          <p class="mt-2 text-2xl font-bold tracking-tight">
            {{ dashboard.stats.totalLeads }}
          </p>
        </div>

        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 px-5 py-4 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <p class="text-xs font-semibold text-base-content/50">Kazanılan</p>

          <p class="mt-2 text-2xl font-bold tracking-tight text-success">
            {{ dashboard.stats.wonLeads }}
          </p>
        </div>

        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 px-5 py-4 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <p class="text-xs font-semibold text-base-content/50">Kaybedilen</p>

          <p class="mt-2 text-2xl font-bold tracking-tight text-error">
            {{ dashboard.stats.lostLeads }}
          </p>
        </div>

        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 px-5 py-4 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <p class="text-xs font-semibold text-base-content/50">Bu Ay Açılan</p>

          <p class="mt-2 text-2xl font-bold tracking-tight">
            {{ dashboard.stats.leadsThisMonth }}
          </p>
        </div>

        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 px-5 py-4 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <p class="text-xs font-semibold text-base-content/50">
            Bu Ay Kazanılan
          </p>

          <p class="mt-2 text-2xl font-bold tracking-tight text-error">
            {{ dashboard.stats.wonLeadsThisMonth }}
          </p>
        </div>

        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 px-5 py-4 shadow-sm transition-all duration-200 hover:border-primary/20 hover:shadow-md"
        >
          <p class="text-xs font-semibold text-base-content/50">Dönüşüm</p>

          <p class="mt-2 text-2xl font-bold tracking-tight">
            %{{ Number(dashboard.stats.conversionRate || 0).toFixed(1) }}
          </p>
        </div>
      </div>

      <!-- Charts -->

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-7 mt-10">
        <div
          class="overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-base-content/20 hover:shadow-md"
        >
          <div
            class="flex items-center justify-between border-b border-base-300/70 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold tracking-tight">
                Lead Durum Dağılımı
              </h2>

              <p class="mt-1 text-sm text-base-content/55">
                Satış sürecindeki tüm leadlerin dağılımı
              </p>
            </div>

            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10"
            >
              <ChartNoAxesColumn class="h-5 w-5 text-primary" />
            </div>
          </div>

          <div class="px-6 py-6">
            <LeadStatusChart :data="leadChart" />
          </div>
        </div>

        <!-- Pipeline -->

        <div
          class="overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-base-content/20 hover:shadow-md"
        >
          <div
            class="flex items-center justify-between border-b border-base-300/70 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold tracking-tight">
                Pipeline Dağılımı
              </h2>

              <p class="mt-1 text-sm text-base-content/55">
                Pipeline değerlerinin aşamalara göre dağılımı
              </p>
            </div>

            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10"
            >
              <TrendingUp class="h-5 w-5 text-success" />
            </div>
          </div>

          <div class="px-6 py-6">
            <PipelineChart :data="pipelineChart" />
          </div>
        </div>
      </div>
      <!-- Aylık Satış Performansı -->
      <div
        class="mt-10 overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-base-content/20 hover:shadow-md"
      >
        <div
          class="flex items-center justify-between border-b border-base-300/70 px-6 py-5"
        >
          <div>
            <h2 class="text-xl font-bold tracking-tight">
              Aylık Satış Performansı
            </h2>

            <p class="mt-1 text-sm text-base-content/55">
              Son 6 ayda kazanılan satışların toplam değeri
            </p>
          </div>

          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10"
          >
            <TrendingUp class="h-5 w-5 text-success" />
          </div>
        </div>

        <div class="px-6 py-6">
          <MonthlySalesChart v-if="monthlySales.length" :data="monthlySales" />

          <div
            v-else
            class="flex min-h-64 items-center justify-center text-sm text-base-content/45"
          >
            Henüz satış verisi bulunmuyor.
          </div>
        </div>
      </div>
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-7 mt-10">
        <!-- SON LEADLER -->
        <!-- SON LEADLER -->
        <div
          class="overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-base-content/20 hover:shadow-md"
        >
          <div
            class="flex items-center justify-between border-b border-base-300/70 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold tracking-tight">Son Leadler</h2>

              <p class="mt-1 text-sm text-base-content/55">
                Sisteme en son eklenen satış fırsatları
              </p>
            </div>

            <div
              class="inline-flex min-w-8 items-center justify-center rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
            >
              {{ dashboard.recentLeads.length }}
            </div>
          </div>

          <div v-if="dashboard.recentLeads.length > 0" class="overflow-x-auto">
            <table class="table">
              <thead class="bg-base-200/40">
                <tr
                  class="text-xs uppercase tracking-wide text-base-content/45"
                >
                  <th class="px-6">Müşteri</th>
                  <th>Durum</th>
                  <th>Tutar</th>
                  <th class="pr-6">Tarih</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="lead in dashboard.recentLeads"
                  :key="lead.id"
                  class="border-base-300/60 transition-colors hover:bg-base-200/35"
                >
                  <td class="px-6 font-semibold">
                    {{ lead.customer?.full_name || "-" }}
                  </td>

                  <td>
                    <span
                      class="badge badge-sm badge-outline"
                      :class="badgeClass(lead.status)"
                    >
                      {{ badgeLabel(lead.status) }}
                    </span>
                  </td>

                  <td class="font-semibold">
                    ₺{{
                      Number(lead.estimated_value || 0).toLocaleString("tr-TR")
                    }}
                  </td>

                  <td class="pr-6 text-base-content/55">
                    {{ new Date(lead.created_at).toLocaleDateString("tr-TR") }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            v-else
            class="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center"
          >
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"
            >
              <Flame class="h-5 w-5" />
            </div>

            <h3 class="mt-4 font-semibold">Henüz lead bulunmuyor</h3>

            <p class="mt-1 text-sm text-base-content/50">
              Yeni leadler eklendiğinde burada görüntülenecek.
            </p>
          </div>
        </div>

        <!-- SON MÜŞTERİLER -->

        <!-- SON MÜŞTERİLER -->
        <div
          class="overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 shadow-sm transition-all duration-200 hover:border-base-content/20 hover:shadow-md"
        >
          <div
            class="flex items-center justify-between border-b border-base-300/70 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold tracking-tight">Son Müşteriler</h2>

              <p class="mt-1 text-sm text-base-content/55">
                Son oluşturulan müşteri kayıtları
              </p>
            </div>

            <div
              class="inline-flex min-w-8 items-center justify-center rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success"
            >
              {{ dashboard.recentCustomers.length }}
            </div>
          </div>

          <div
            v-if="dashboard.recentCustomers.length > 0"
            class="overflow-x-auto"
          >
            <table class="table">
              <thead class="bg-base-200/40">
                <tr
                  class="text-xs uppercase tracking-wide text-base-content/45"
                >
                  <th class="px-6">Ad Soyad</th>
                  <th class="pr-6">E-posta</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="customer in dashboard.recentCustomers"
                  :key="customer.id"
                  class="border-base-300/60 transition-colors hover:bg-base-200/35"
                >
                  <td class="px-6 font-semibold">
                    {{ customer.full_name || "-" }}
                  </td>

                  <td class="pr-6 text-base-content/65">
                    {{ customer.email || "-" }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            v-else
            class="flex min-h-56 flex-col items-center justify-center px-6 py-10 text-center"
          >
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10 text-success"
            >
              <Users class="h-5 w-5" />
            </div>

            <h3 class="mt-4 font-semibold">Henüz müşteri bulunmuyor</h3>

            <p class="mt-1 text-sm text-base-content/50">
              Yeni müşteriler eklendiğinde burada görüntülenecek.
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
