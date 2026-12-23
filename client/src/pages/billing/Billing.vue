<script setup>
import { computed, onMounted, ref } from "vue";
import billingService from "@/services/billing.service.js";

const loading = ref(true);
const errorMessage = ref("");
const showPlanModal = ref(false);
const billing = ref(null);
const error = ref("");

const company = ref(null);
const subscription = ref(null);
const invoices = ref([]);
const plans = ref([]);

const showUpgradeModal = ref(false);

const openUpgradeModal = () => {
  showUpgradeModal.value = true;
};

const closeUpgradeModal = () => {
  showUpgradeModal.value = false;
};

const selectablePlans = computed(() => {
  const order = {
    FREE: 1,
    STARTER: 2,
    PRO: 3,
    ENTERPRISE: 4,
  };

  return [...plans.value].sort((a, b) => {
    return (order[a.code] || 99) - (order[b.code] || 99);
  });
});
const formatCurrency = (value, currency = "TRY") => {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
};

const showEnterpriseModal = ref(false);

const openEnterpriseModal = () => {
  showEnterpriseModal.value = true;
};

const closeEnterpriseModal = () => {
  showEnterpriseModal.value = false;
  resetEnterpriseForm();
};

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
};

const usage = ref({
  users: 0,
  teams: 0,
  customers: 0,
  leads: 0,
});

const usagePercent = (used, limit) => {
  const safeUsed = Number(used ?? 0);
  const safeLimit = Number(limit ?? 0);

  if (!safeLimit || safeLimit <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((safeUsed / safeLimit) * 100));
};

const enterpriseForm = ref({
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  employee_count: "",
  message: "",
});

const enterpriseSubmitting = ref(false);
const enterpriseError = ref("");
const enterpriseSuccess = ref(false);

const resetEnterpriseForm = () => {
  enterpriseForm.value = {
    contact_name: "",
    contact_email: "",
    contact_phone: "",
    employee_count: "",
    message: "",
  };

  enterpriseError.value = "";
  enterpriseSuccess.value = false;
};

const submitEnterpriseRequest = async () => {
  try {
    enterpriseError.value = "";
    enterpriseSubmitting.value = true;

    await billingService.createEnterpriseRequest({
      contact_name: enterpriseForm.value.contact_name,
      contact_email: enterpriseForm.value.contact_email,
      contact_phone: enterpriseForm.value.contact_phone,
      employee_count: enterpriseForm.value.employee_count,
      message: enterpriseForm.value.message,
    });

    enterpriseSuccess.value = true;
  } catch (error) {
    console.error("ENTERPRISE REQUEST ERROR:", error);

    enterpriseError.value =
      error.response?.data?.message ||
      "Enterprise iletişim talebi oluşturulamadı.";
  } finally {
    enterpriseSubmitting.value = false;
  }
};

const statusLabels = {
  trial: "Deneme",
  active: "Aktif",
  past_due: "Ödeme Gecikmiş",
  cancelled: "İptal Edildi",

  draft: "Taslak",
  open: "Açık",
  paid: "Ödendi",
  overdue: "Vadesi Geçmiş",
  void: "İptal",
};

const statusBadgeClass = (status) => {
  const classes = {
    active: "badge-success",
    paid: "badge-success",

    trial: "badge-info",
    open: "badge-info",

    past_due: "badge-warning",
    overdue: "badge-warning",

    cancelled: "badge-error",
    void: "badge-ghost",
    draft: "badge-ghost",
  };

  return classes[status] || "badge-ghost";
};

const plan = computed(() => subscription.value?.plan ?? null);

const pendingPlan = computed(() => subscription.value?.pending_plan ?? null);

const subscribing = ref(false);

const changingPlanId = ref(null);
const planChangeError = ref("");

const cancellingPlanChange = ref(false);
const cancelPlanChangeError = ref("");

const changePlan = async (targetPlan) => {
  if (!targetPlan?.id) {
    return;
  }

  // Mevcut plana tekrar istek gönderme.
  if (targetPlan.id === plan.value?.id) {
    return;
  }

  // Enterprise self-service değil.
  if (targetPlan.code === "ENTERPRISE") {
    return;
  }

  try {
    planChangeError.value = "";
    changingPlanId.value = targetPlan.id;

    await billingService.changePlan(targetPlan.id);

    await loadBillingOverview();

    closeUpgradeModal();
  } catch (error) {
    console.error("CHANGE PLAN ERROR:", error);

    planChangeError.value =
      error.response?.data?.message || "Plan değiştirilemedi.";
  } finally {
    changingPlanId.value = null;
  }
};

const cancelPlanChange = async () => {
  try {
    cancelPlanChangeError.value = "";
    cancellingPlanChange.value = true;

    await billingService.cancelPlanChange();

    await loadBillingOverview();
  } catch (error) {
    console.error("CANCEL PLAN CHANGE ERROR:", error);

    cancelPlanChangeError.value =
      error.response?.data?.message || "Plan değişikliği iptal edilemedi.";
  } finally {
    cancellingPlanChange.value = false;
  }
};

const subscribeFree = async (planId) => {
  try {
    subscribing.value = true;

    await billingService.subscribeFree(planId);

    await loadBillingOverview();
  } catch (error) {
    console.error("FREE SUBSCRIBE ERROR:", error);

    errorMessage.value =
      error.response?.data?.message || "Ücretsiz plan aktif edilemedi.";
  } finally {
    subscribing.value = false;
  }
};

const loadBillingOverview = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await billingService.getOverview();

    company.value = response.data?.company ?? null;
    subscription.value = response.data?.subscription ?? null;
    usage.value = response.data?.usage ?? {
      users: 0,
      teams: 0,
      customers: 0,
      leads: 0,
    };
    plans.value = response.data?.plans ?? [];
    invoices.value = response.data?.invoices ?? [];
  } catch (error) {
    console.error("BILLING OVERVIEW ERROR:", error);

    errorMessage.value =
      error.response?.data?.message || "Abonelik bilgileri alınamadı.";
  } finally {
    loading.value = false;
  }
};

onMounted(loadBillingOverview);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <!-- HEADER -->
      <div>
        <h1 class="text-3xl font-bold">Abonelik ve Faturalandırma</h1>
      </div>
      <!-- LOADING -->
      <div
        v-if="loading"
        class="flex min-h-64 items-center justify-center rounded-2xl border border-base-300 bg-base-100"
      >
        <span class="loading loading-spinner loading-lg" />
      </div>

      <!-- ERROR -->
      <div v-else-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <template v-else>
        <!-- NO SUBSCRIPTION / PLAN SELECTION -->
        <div v-if="!subscription" class="space-y-6">
          <div
            v-if="plans.length === 0"
            class="rounded-2xl border border-base-300 bg-base-100 p-8 text-center"
          >
            <p class="text-base-content/60">
              Şu anda kullanılabilir bir abonelik planı bulunmuyor.
            </p>
          </div>

          <div v-else class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <div
              v-for="item in plans"
              :key="item.id"
              :class="[
                'relative flex flex-col rounded-2xl border bg-base-100 p-6',
                item.code === 'PRO' ? 'border-primary' : 'border-base-300',
              ]"
            >
              <!-- POPULAR -->
              <div v-if="item.code === 'PRO'" class="absolute right-5 top-5">
                <span class="badge badge-primary"> Popüler </span>
              </div>

              <!-- PLAN NAME -->
              <div>
                <div class="text-sm font-semibold text-primary">
                  {{ item.code }}
                </div>

                <h3 class="mt-2 text-2xl font-bold">
                  {{ item.name }}
                </h3>

                <p class="mt-3 min-h-10 text-sm text-base-content/60">
                  {{ item.description || "Abonelik planı" }}
                </p>
              </div>

              <!-- PRICE -->
              <div class="mt-8">
                <!-- ENTERPRISE -->
                <template v-if="item.code === 'ENTERPRISE'">
                  <div class="text-3xl font-bold">Özel Fiyat</div>

                  <div class="mt-1 text-sm text-base-content/50">
                    İhtiyaca göre fiyatlandırılır
                  </div>
                </template>

                <!-- FREE -->
                <template v-else-if="item.code === 'FREE'">
                  <div class="text-3xl font-bold">Ücretsiz</div>

                  <div class="mt-1 text-sm text-base-content/50">Süresiz</div>
                </template>

                <!-- PAID PLANS -->
                <template v-else>
                  <div class="flex items-end gap-2">
                    <span class="text-3xl font-bold">
                      {{ formatCurrency(item.price_monthly, item.currency) }}
                    </span>

                    <span class="mb-1 text-sm text-base-content/50">
                      / ay
                    </span>
                  </div>
                </template>
              </div>

              <!-- LIMITS -->
              <div class="mt-6 flex-1 space-y-3 border-t border-base-300 pt-5">
                <div class="flex items-center justify-between gap-4 text-sm">
                  <span class="text-base-content/60"> Çalışan </span>

                  <span class="font-semibold">
                    {{ item.max_users ?? "Sınırsız" }}
                  </span>
                </div>

                <div class="flex items-center justify-between gap-4 text-sm">
                  <span class="text-base-content/60"> Takım </span>

                  <span class="font-semibold">
                    {{ item.max_teams ?? "Sınırsız" }}
                  </span>
                </div>

                <div class="flex items-center justify-between gap-4 text-sm">
                  <span class="text-base-content/60"> Müşteri </span>

                  <span class="font-semibold">
                    {{ item.max_customers ?? "Sınırsız" }}
                  </span>
                </div>

                <div class="flex items-center justify-between gap-4 text-sm">
                  <span class="text-base-content/60"> Lead </span>

                  <span class="font-semibold">
                    {{ item.max_leads ?? "Sınırsız" }}
                  </span>
                </div>
              </div>

              <!-- ACTION -->
              <div class="mt-6">
                <button
                  v-if="item.code === 'ENTERPRISE'"
                  type="button"
                  class="btn btn-outline w-full"
                  @click="openEnterpriseModal"
                >
                  İletişime Geç
                </button>

                <button
                  v-else
                  type="button"
                  @click="item.code === 'FREE' && subscribeFree(item.id)"
                  :disabled="subscribing"
                  :class="[
                    'btn w-full',
                    item.code === 'PRO' ? 'btn-primary' : 'btn-outline',
                  ]"
                >
                  {{ item.code === "FREE" ? "Ücretsiz Başla" : "Planı Seç" }}
                </button>
              </div>
            </div>
          </div>

          <div v-if="invoices.length > 0" class="alert">
            Daha önce oluşturulmuş faturalarınız mevcut. Abonelik
            oluşturulduktan sonra fatura geçmişiniz korunacaktır.
          </div>
        </div>

        <template v-else>
          <!-- PLAN -->
          <div
            class="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.6fr)]"
          >
            <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
              <div
                class="flex flex-col gap-6 md:flex-row md:items-start md:justify-between"
              >
                <div>
                  <div class="flex items-center gap-3">
                    <h2 class="text-2xl font-bold">
                      {{ plan?.name || "Plan" }}
                    </h2>

                    <span
                      :class="['badge', statusBadgeClass(subscription.status)]"
                    >
                      {{
                        statusLabels[subscription.status] || subscription.status
                      }}
                    </span>
                  </div>

                  <p
                    v-if="plan?.description"
                    class="mt-3 max-w-2xl text-sm text-base-content/60"
                  >
                    {{ plan.description }}
                  </p>

                  <div class="mt-6">
                    <span class="text-4xl font-bold">
                      {{
                        formatCurrency(
                          plan?.price_monthly,
                          plan?.currency || "TRY",
                        )
                      }}
                    </span>

                    <span class="ml-1 text-base-content/50"> / ay </span>
                  </div>
                </div>

                <div class="rounded-xl bg-base-200/60 p-4 text-sm md:min-w-64">
                  <div class="text-base-content/50">
                    Abonelik Başlangıç Tarihi
                  </div>

                  <div class="mt-2 font-semibold">
                    {{ formatDate(subscription.current_period_start) }}
                  </div>

                  <div class="my-1 text-base-content/40">↓</div>

                  <div class="text-base-content/50">Abonelik Bitiş Tarihi</div>

                  <div class="font-semibold">
                    {{ formatDate(subscription.current_period_end) }}
                  </div>

                  <div
                    v-if="subscription.cancel_at"
                    class="mt-4 border-t border-base-300 pt-4"
                  >
                    <div class="text-base-content/50">İptal tarihi</div>

                    <div class="mt-1 font-semibold">
                      {{ formatDate(subscription.cancel_at) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- COMPANY -->
            <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
              <div class="text-sm text-base-content/50">Şirket</div>

              <div class="mt-2 text-xl font-bold">
                {{ company?.name || "-" }}
              </div>

              <div class="mt-6 text-sm text-base-content/50">Plan kodu</div>

              <div class="mt-2">
                <span class="badge badge-outline">
                  {{ plan?.code || company?.plan || "-" }}
                </span>
              </div>

              <div class="mt-6 flex justify-end">
                <button
                  type="button"
                  class="btn btn-primary h-10 min-h-10 rounded-xl px-4"
                  @click="openUpgradeModal"
                >
                  Planı Değiştir
                </button>
              </div>
            </div>
          </div>
          <!-- PENDING PLAN CHANGE -->
          <!-- PENDING PLAN CHANGE -->
          <div
            v-if="pendingPlan"
            class="rounded-2xl border border-warning/30 bg-warning/10 p-5"
          >
            <div
              class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div class="font-semibold text-warning">
                  Plan değişikliği planlandı
                </div>

                <p class="mt-1 text-sm text-base-content/70">
                  <strong>{{ pendingPlan.name }}</strong>
                  planına geçişiniz
                  <strong>
                    {{ formatDate(subscription.current_period_end) }}
                  </strong>
                  tarihinde gerçekleşecek.
                </p>

                <p v-if="cancelPlanChangeError" class="mt-2 text-sm text-error">
                  {{ cancelPlanChangeError }}
                </p>
              </div>

              <button
                type="button"
                class="btn btn-outline btn-sm shrink-0"
                :disabled="cancellingPlanChange"
                @click="cancelPlanChange"
              >
                <span
                  v-if="cancellingPlanChange"
                  class="loading loading-spinner loading-xs"
                />

                <span>
                  {{
                    cancellingPlanChange
                      ? "İptal ediliyor..."
                      : "Plan Değişikliğini İptal Et"
                  }}
                </span>
              </button>
            </div>
          </div>
          <!-- LIMITS -->
          <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
            <h2 class="text-xl font-bold">Plan Kullanımı</h2>

            <p class="mt-1 text-sm text-base-content/60">
              Mevcut planınızdaki kullanım ve limit durumları.
            </p>

            <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <!-- USERS -->
              <div class="rounded-xl bg-base-200/60 p-5">
                <div class="text-sm text-base-content/50">Çalışan</div>

                <div class="mt-2 flex items-end justify-between gap-3">
                  <div class="text-2xl font-bold">
                    {{ usage.users }}
                    <span class="text-base font-medium text-base-content/40">
                      /
                      {{ plan?.max_users ?? "∞" }}
                    </span>
                  </div>

                  <div class="text-sm font-semibold text-base-content/60">
                    {{ usagePercent(usage.users, plan?.max_users) }}%
                  </div>
                </div>

                <progress
                  class="progress progress-primary mt-4 w-full"
                  :value="usagePercent(usage.users, plan?.max_users)"
                  max="100"
                />
              </div>

              <!-- TEAMS -->
              <div class="rounded-xl bg-base-200/60 p-5">
                <div class="text-sm text-base-content/50">Takım</div>

                <div class="mt-2 flex items-end justify-between gap-3">
                  <div class="text-2xl font-bold">
                    {{ usage.teams }}
                    <span class="text-base font-medium text-base-content/40">
                      /
                      {{ plan?.max_teams ?? "∞" }}
                    </span>
                  </div>

                  <div class="text-sm font-semibold text-base-content/60">
                    {{ usagePercent(usage.teams, plan?.max_teams) }}%
                  </div>
                </div>

                <progress
                  class="progress progress-primary mt-4 w-full"
                  :value="usagePercent(usage.teams, plan?.max_teams)"
                  max="100"
                />
              </div>

              <!-- CUSTOMERS -->
              <div class="rounded-xl bg-base-200/60 p-5">
                <div class="text-sm text-base-content/50">Müşteri</div>

                <div class="mt-2 flex items-end justify-between gap-3">
                  <div class="text-2xl font-bold">
                    {{ usage.customers }}
                    <span class="text-base font-medium text-base-content/40">
                      /
                      {{ plan?.max_customers ?? "∞" }}
                    </span>
                  </div>

                  <div class="text-sm font-semibold text-base-content/60">
                    {{ usagePercent(usage.customers, plan?.max_customers) }}%
                  </div>
                </div>

                <progress
                  class="progress progress-primary mt-4 w-full"
                  :value="usagePercent(usage.customers, plan?.max_customers)"
                  max="100"
                />
              </div>

              <!-- LEADS -->
              <div class="rounded-xl bg-base-200/60 p-5">
                <div class="text-sm text-base-content/50">Lead</div>

                <div class="mt-2 flex items-end justify-between gap-3">
                  <div class="text-2xl font-bold">
                    {{ usage.leads }}
                    <span class="text-base font-medium text-base-content/40">
                      /
                      {{ plan?.max_leads ?? "∞" }}
                    </span>
                  </div>

                  <div class="text-sm font-semibold text-base-content/60">
                    {{ usagePercent(usage.leads, plan?.max_leads) }}%
                  </div>
                </div>

                <progress
                  class="progress progress-primary mt-4 w-full"
                  :value="usagePercent(usage.leads, plan?.max_leads)"
                  max="100"
                />
              </div>
            </div>
          </div>

          <!-- INVOICES -->
          <div
            class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
          >
            <div class="border-b border-base-300 p-6">
              <h2 class="text-xl font-bold">Fatura Geçmişi</h2>

              <p class="mt-1 text-sm text-base-content/60">
                Şirketinize ait geçmiş ve mevcut faturalar.
              </p>
            </div>

            <div
              v-if="invoices.length === 0"
              class="p-10 text-center text-base-content/50"
            >
              Henüz fatura bulunmuyor.
            </div>

            <div v-else class="overflow-x-auto">
              <table class="table">
                <thead>
                  <tr>
                    <th>Fatura</th>
                    <th>Dönem</th>
                    <th>Tutar</th>
                    <th>Vade</th>
                    <th>Durum</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="invoice in invoices" :key="invoice.id">
                    <td class="font-semibold">
                      {{ invoice.invoice_number }}
                    </td>

                    <td>
                      <template
                        v-if="
                          invoice.billing_period_start &&
                          invoice.billing_period_end
                        "
                      >
                        {{ formatDate(invoice.billing_period_start) }}
                        -
                        {{ formatDate(invoice.billing_period_end) }}
                      </template>

                      <span v-else class="text-base-content/40"> - </span>
                    </td>

                    <td class="font-semibold">
                      {{
                        formatCurrency(invoice.total_amount, invoice.currency)
                      }}
                    </td>

                    <td>
                      {{ formatDate(invoice.due_at) }}
                    </td>

                    <td>
                      <span
                        :class="['badge', statusBadgeClass(invoice.status)]"
                      >
                        {{ statusLabels[invoice.status] || invoice.status }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </template>
      </template>
      <!-- UPGRADE PLAN MODAL -->
      <div
        v-if="showUpgradeModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
        @click.self="closeUpgradeModal"
      >
        <div
          class="relative max-h-[92vh] w-full max-w-7xl overflow-y-auto rounded-3xl border border-base-300 bg-base-100 p-6 shadow-2xl md:p-8"
        >
          <!-- CLOSE -->
          <button
            type="button"
            class="btn btn-circle btn-ghost absolute right-4 top-4 z-10"
            @click="closeUpgradeModal"
          >
            ✕
          </button>

          <!-- HEADER -->
          <div class="pr-14">
            <h2 class="text-3xl font-bold">Planınızı Değiştirin</h2>

            <p class="mt-2 text-base-content/60">
              İhtiyacınıza uygun planı seçerek aboneliğinizi
              değiştirebilirsiniz.
            </p>
          </div>

          <div v-if="planChangeError" class="alert alert-error mt-5">
            {{ planChangeError }}
          </div>

          <!-- PLAN CARDS -->
          <div class="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <div
              v-for="item in selectablePlans"
              :key="item.id"
              :class="[
                'relative flex min-h-[520px] flex-col rounded-2xl border p-6 transition',
                item.code === plan?.code
                  ? 'border-primary bg-primary/5'
                  : 'border-base-300 bg-base-200/40 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg',
              ]"
            >
              <!-- BADGES -->
              <div
                v-if="item.code === plan?.code"
                class="absolute right-5 top-5"
              >
                <span class="badge badge-primary"> Mevcut Plan </span>
              </div>

              <div
                v-else-if="item.code === 'PRO'"
                class="absolute right-5 top-5"
              >
                <span class="badge badge-secondary"> Popüler </span>
              </div>

              <!-- PLAN -->
              <div>
                <div class="text-sm font-semibold text-primary">
                  {{ item.code }}
                </div>

                <h3 class="mt-2 text-2xl font-bold">
                  {{ item.name }}
                </h3>

                <p class="mt-3 min-h-12 text-sm text-base-content/60">
                  {{ item.description || "Abonelik planı" }}
                </p>
              </div>
              <!-- PRICE -->
              <div class="mt-8">
                <!-- ENTERPRISE -->
                <template v-if="item.code === 'ENTERPRISE'">
                  <div class="text-3xl font-bold">Özel Fiyat</div>

                  <div class="mt-1 text-sm text-base-content/50">
                    İhtiyaca göre fiyatlandırılır
                  </div>
                </template>

                <!-- FREE -->
                <template v-else-if="item.code === 'FREE'">
                  <div class="text-3xl font-bold">Ücretsiz</div>

                  <div class="mt-1 text-sm text-base-content/50">Süresiz</div>
                </template>

                <!-- PAID -->
                <template v-else>
                  <div class="flex items-end gap-1">
                    <span class="text-3xl font-bold">
                      {{
                        formatCurrency(
                          item.price_monthly,
                          item.currency || "TRY",
                        )
                      }}
                    </span>

                    <span class="mb-1 text-sm text-base-content/50">
                      / ay
                    </span>
                  </div>
                </template>
              </div>

              <!-- LIMITS -->
              <div class="mt-6 flex-1 space-y-4 border-t border-base-300 pt-5">
                <div class="flex items-center justify-between gap-4">
                  <span class="text-sm text-base-content/60"> Çalışan </span>

                  <span class="font-semibold">
                    {{ item.max_users ?? "Sınırsız" }}
                  </span>
                </div>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-sm text-base-content/60"> Takım </span>

                  <span class="font-semibold">
                    {{ item.max_teams ?? "Sınırsız" }}
                  </span>
                </div>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-sm text-base-content/60"> Müşteri </span>

                  <span class="font-semibold">
                    {{ item.max_customers ?? "Sınırsız" }}
                  </span>
                </div>

                <div class="flex items-center justify-between gap-4">
                  <span class="text-sm text-base-content/60"> Lead </span>

                  <span class="font-semibold">
                    {{ item.max_leads ?? "Sınırsız" }}
                  </span>
                </div>
              </div>

              <!-- ACTION -->
              <div class="mt-6">
                <!-- CURRENT PLAN -->
                <button
                  v-if="item.code === plan?.code"
                  type="button"
                  class="btn w-full"
                  disabled
                >
                  Mevcut Plan
                </button>

                <!-- ENTERPRISE -->
                <button
                  v-else-if="item.code === 'ENTERPRISE'"
                  type="button"
                  class="btn btn-outline w-full"
                  @click="openEnterpriseModal"
                >
                  İletişime Geç
                </button>

                <!-- CHANGE PLAN -->
                <button
                  v-else
                  type="button"
                  class="btn btn-primary w-full"
                  :disabled="changingPlanId !== null"
                  @click="changePlan(item)"
                >
                  <span
                    v-if="changingPlanId === item.id"
                    class="loading loading-spinner loading-sm"
                  />

                  <span v-if="changingPlanId === item.id">
                    Değiştiriliyor...
                  </span>

                  <span v-else> {{ item.name }} Planına Geç </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- ENTERPRISE CONTACT MODAL -->
      <div
        v-if="showEnterpriseModal"
        class="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
        @click.self="closeEnterpriseModal"
      >
        <div
          class="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-base-300 bg-base-100 p-8 shadow-2xl"
        >
          <button
            type="button"
            class="btn btn-circle btn-ghost absolute right-4 top-4"
            :disabled="enterpriseSubmitting"
            @click="closeEnterpriseModal"
          >
            ✕
          </button>

          <div class="pr-12">
            <h2 class="text-2xl font-bold">Enterprise İletişim Talebi</h2>

            <p class="mt-2 text-sm leading-6 text-base-content/60">
              Kurumsal ihtiyaçlarınızı bize iletin. Ekibimiz sizinle iletişime
              geçsin.
            </p>
          </div>

          <!-- SUCCESS -->
          <div v-if="enterpriseSuccess" class="mt-6">
            <div
              class="rounded-2xl border border-success/30 bg-success/10 p-6 text-center"
            >
              <div class="text-lg font-bold text-success">
                Talebiniz başarıyla oluşturuldu.
              </div>

              <p class="mt-2 text-sm text-base-content/60">
                Enterprise ekibimiz sizinle iletişime geçecektir.
              </p>
            </div>

            <div class="mt-6 flex justify-end">
              <button
                type="button"
                class="btn btn-primary"
                @click="closeEnterpriseModal"
              >
                Tamam
              </button>
            </div>
          </div>

          <!-- FORM -->
          <div v-else class="mt-6 space-y-5">
            <div class="rounded-2xl bg-base-200/60 p-5">
              <div class="text-sm text-base-content/50">Şirket</div>

              <div class="mt-1 font-semibold">
                {{ company?.name || "-" }}
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-semibold">
                  Yetkili Adı
                </label>

                <input
                  v-model="enterpriseForm.contact_name"
                  type="text"
                  class="input input-bordered w-full"
                  placeholder="Ad Soyad"
                  :disabled="enterpriseSubmitting"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold">
                  E-posta
                </label>

                <input
                  v-model="enterpriseForm.contact_email"
                  type="email"
                  class="input input-bordered w-full"
                  placeholder="ornek@firma.com"
                  :disabled="enterpriseSubmitting"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold">
                  Telefon
                </label>

                <input
                  v-model="enterpriseForm.contact_phone"
                  type="text"
                  class="input input-bordered w-full"
                  placeholder="05xx xxx xx xx"
                  :disabled="enterpriseSubmitting"
                />
              </div>

              <div>
                <label class="mb-2 block text-sm font-semibold">
                  Çalışan Sayısı
                </label>

                <input
                  v-model="enterpriseForm.employee_count"
                  type="number"
                  min="1"
                  class="input input-bordered w-full"
                  placeholder="Örn. 75"
                  :disabled="enterpriseSubmitting"
                />
              </div>
            </div>

            <div>
              <label class="mb-2 block text-sm font-semibold"> Not </label>

              <textarea
                v-model="enterpriseForm.message"
                class="textarea textarea-bordered min-h-32 w-full"
                placeholder="Enterprise planla ilgili ihtiyaçlarınızı yazabilirsiniz..."
                :disabled="enterpriseSubmitting"
              />
            </div>

            <div v-if="enterpriseError" class="alert alert-error text-sm">
              {{ enterpriseError }}
            </div>

            <div class="flex justify-end gap-3">
              <button
                type="button"
                class="btn btn-ghost"
                :disabled="enterpriseSubmitting"
                @click="closeEnterpriseModal"
              >
                Vazgeç
              </button>

              <button
                type="button"
                class="btn btn-primary"
                :disabled="
                  enterpriseSubmitting ||
                  !enterpriseForm.contact_name.trim() ||
                  !enterpriseForm.contact_email.trim()
                "
                @click="submitEnterpriseRequest"
              >
                <span
                  v-if="enterpriseSubmitting"
                  class="loading loading-spinner loading-sm"
                />

                {{
                  enterpriseSubmitting
                    ? "Gönderiliyor..."
                    : "İletişim Talebi Oluştur"
                }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
