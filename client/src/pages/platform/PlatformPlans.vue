<script setup>
import { computed, onMounted, ref } from "vue";
import { useToast } from "vue-toastification";
import { Check, Crown, Sparkles, Trash2 } from "lucide-vue-next";

import platformService from "@/services/platform.service";

const toast = useToast();

const loading = ref(true);
const plans = ref([]);

const saving = ref(false);

const createModalOpen = ref(false);
const editModalOpen = ref(false);

const selectedPlan = ref(null);

const emptyForm = () => ({
  code: "",
  name: "",
  description: "",
  price_monthly: 0,
  currency: "TRY",
  max_users: null,
  max_teams: null,
  max_customers: null,
  max_leads: null,
  status: "active",
});

const form = ref(emptyForm());

const planOrder = {
  FREE: 1,
  STARTER: 2,
  PRO: 3,
  ENTERPRISE: 4,
};

const orderedPlans = computed(() => {
  return [...plans.value].sort((a, b) => {
    return (planOrder[a.code] ?? 99) - (planOrder[b.code] ?? 99);
  });
});

const loadPlans = async () => {
  loading.value = true;

  try {
    const response = await platformService.getPlans();
    plans.value = response.data ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Planlar alınamadı.");
  } finally {
    loading.value = false;
  }
};

const formatPrice = (plan) => {
  if (plan.code === "ENTERPRISE") {
    return null;
  }

  return new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 0,
  }).format(plan.price_monthly || 0);
};

const formatLimit = (value) => {
  if (value === null || value === undefined) {
    return "Sınırsız";
  }

  return new Intl.NumberFormat("tr-TR").format(value);
};

const isRecommended = (plan) => {
  return plan.code === "PRO";
};

const features = (plan) => [
  `${formatLimit(plan.max_users)} çalışan`,
  `${formatLimit(plan.max_teams)} takım`,
  `${formatLimit(plan.max_customers)} müşteri`,
  `${formatLimit(plan.max_leads)} lead`,
];

const openCreateModal = () => {
  form.value = emptyForm();
  createModalOpen.value = true;
};

const closeCreateModal = () => {
  createModalOpen.value = false;
  form.value = emptyForm();
};

const openEditModal = (plan) => {
  selectedPlan.value = plan;

  form.value = {
    code: plan.code,
    name: plan.name,
    description: plan.description || "",
    price_monthly: Number(plan.price_monthly || 0),
    currency: plan.currency || "TRY",
    max_users: plan.max_users,
    max_teams: plan.max_teams,
    max_customers: plan.max_customers,
    max_leads: plan.max_leads,
    status: plan.status,
  };

  editModalOpen.value = true;
};

const closeEditModal = () => {
  editModalOpen.value = false;
  selectedPlan.value = null;
  form.value = emptyForm();
};

const createPlan = async () => {
  saving.value = true;

  try {
    await platformService.createPlan({
      ...form.value,

      code: form.value.code.trim().toUpperCase(),
      name: form.value.name.trim(),

      description: form.value.description?.trim() || undefined,

      price_monthly: Number(form.value.price_monthly),

      max_users:
        form.value.max_users === "" || form.value.max_users === null
          ? null
          : Number(form.value.max_users),

      max_teams:
        form.value.max_teams === "" || form.value.max_teams === null
          ? null
          : Number(form.value.max_teams),

      max_customers:
        form.value.max_customers === "" || form.value.max_customers === null
          ? null
          : Number(form.value.max_customers),

      max_leads:
        form.value.max_leads === "" || form.value.max_leads === null
          ? null
          : Number(form.value.max_leads),
    });

    toast.success("Plan başarıyla oluşturuldu.");

    closeCreateModal();

    await loadPlans();
  } catch (error) {
    toast.error(error.response?.data?.message || "Plan oluşturulamadı.");
  } finally {
    saving.value = false;
  }
};

const updatePlan = async () => {
  if (!selectedPlan.value?.id) {
    return;
  }

  saving.value = true;

  try {
    await platformService.updatePlan(selectedPlan.value.id, {
      name: form.value.name.trim(),

      description: form.value.description?.trim() || undefined,

      price_monthly: Number(form.value.price_monthly),

      currency: form.value.currency,

      max_users:
        form.value.max_users === "" || form.value.max_users === null
          ? null
          : Number(form.value.max_users),

      max_teams:
        form.value.max_teams === "" || form.value.max_teams === null
          ? null
          : Number(form.value.max_teams),

      max_customers:
        form.value.max_customers === "" || form.value.max_customers === null
          ? null
          : Number(form.value.max_customers),

      max_leads:
        form.value.max_leads === "" || form.value.max_leads === null
          ? null
          : Number(form.value.max_leads),

      status: form.value.status,
    });

    toast.success("Plan başarıyla güncellendi.");

    closeEditModal();

    await loadPlans();
  } catch (error) {
    toast.error(error.response?.data?.message || "Plan güncellenemedi.");
  } finally {
    saving.value = false;
  }
};

const togglePlanStatus = async (plan) => {
  const newStatus = plan.status === "active" ? "inactive" : "active";

  try {
    await platformService.updatePlanStatus(plan.id, newStatus);

    toast.success(
      newStatus === "active" ? "Plan aktif edildi." : "Plan pasif edildi.",
    );

    await loadPlans();
  } catch (error) {
    toast.error(error.response?.data?.message || "Plan durumu güncellenemedi.");
  }
};

const deletePlan = async (plan) => {
  const confirmed = window.confirm(
    `"${plan.name}" planını silmek istediğinize emin misiniz?`,
  );

  if (!confirmed) {
    return;
  }

  try {
    await platformService.deletePlan(plan.id);

    toast.success("Plan başarıyla silindi.");

    await loadPlans();
  } catch (error) {
    toast.error(error.response?.data?.message || "Plan silinemedi.");
  }
};

onMounted(loadPlans);
</script>

<template>
  <section class="plans-page">
    <!-- LOADING -->
    <div v-if="loading" class="flex min-h-[420px] items-center justify-center">
      <span class="loading loading-spinner loading-lg text-primary" />
    </div>

    <!-- PRICING PANEL -->
    <div v-else-if="orderedPlans.length" class="pricing-shell">
      <!-- dekoratif glow -->
      <div class="pricing-glow pricing-glow-left" />
      <div class="pricing-glow pricing-glow-right" />

      <div class="pricing-heading">
        <div>
          <h2>İhtiyacına uygun paketi seç</h2>

          <p>Tüm paketleri tek ekrandan yönetin.</p>
        </div>

        <button
          type="button"
          class="btn btn-primary gap-2 rounded-xl px-5"
          @click="openCreateModal"
        >
          <span class="text-lg leading-none">+</span>
          Yeni Plan
        </button>
      </div>

      <div class="pricing-grid">
        <article
          v-for="(plan, index) in orderedPlans"
          :key="plan.id"
          :style="{ animationDelay: `${index * 90}ms` }"
          :class="[
            'pricing-card',
            isRecommended(plan) ? 'pricing-card-featured' : '',
            plan.code === 'ENTERPRISE' ? 'pricing-card-enterprise' : '',
          ]"
        >
          <!-- ÖNERİLEN -->
          <span
            v-if="isRecommended(plan)"
            class="recommended-badge badge badge-primary"
          >
            <Sparkles :size="11" />
            Önerilen
          </span>

          <!-- PLAN -->
          <div class="plan-top">
            <div class="plan-name-row">
              <div v-if="plan.code === 'ENTERPRISE'" class="enterprise-icon">
                <Crown :size="19" />
              </div>

              <h3>
                {{ plan.name }}
              </h3>
            </div>

            <span
              :class="[
                'plan-code',
                plan.code === 'ENTERPRISE' ? 'plan-code-enterprise' : '',
              ]"
            >
              {{ plan.code }}
            </span>

            <p class="plan-description">
              {{ plan.description }}
            </p>
          </div>

          <!-- PRICE -->
          <div class="plan-price">
            <template v-if="plan.code !== 'ENTERPRISE'">
              <div class="price-line">
                <span class="currency">₺</span>

                <strong>
                  {{ formatPrice(plan) }}
                </strong>

                <span class="period"> / ay </span>
              </div>
            </template>

            <template v-else>
              <strong class="enterprise-price"> Özel Teklif </strong>
            </template>
          </div>

          <!-- BUTTONS -->
          <div class="plan-actions">
            <button
              type="button"
              :class="[
                'btn plan-action',
                isRecommended(plan) ? 'btn-primary' : 'btn-ghost',
              ]"
              @click="openEditModal(plan)"
            >
              Planı Düzenle
            </button>

            <button
              type="button"
              class="btn plan-delete-action"
              :aria-label="`${plan.name} planını sil`"
              @click="deletePlan(plan)"
            >
              <Trash2 :size="16" />
              Sil
            </button>
          </div>

          <!-- FEATURES -->
          <div class="plan-features">
            <div
              v-for="feature in features(plan)"
              :key="feature"
              class="feature-row"
            >
              <span
                :class="[
                  'feature-check',
                  isRecommended(plan)
                    ? 'feature-check-primary'
                    : plan.code === 'ENTERPRISE'
                      ? 'feature-check-enterprise'
                      : '',
                ]"
              >
                <Check :size="11" stroke-width="3" />
              </span>

              <span>
                {{ feature }}
              </span>
            </div>
          </div>

          <!-- STATUS -->
          <div class="plan-footer">
            <span
              :class="[
                'badge badge-sm',
                plan.status === 'active' ? 'badge-success' : 'badge-ghost',
              ]"
            >
              {{ plan.status === "active" ? "Aktif" : "Pasif" }}
            </span>
          </div>
        </article>
      </div>
    </div>

    <!-- EMPTY -->
    <div v-else class="pricing-empty">
      <h2>Plan bulunamadı</h2>
      <p>Henüz platform planı oluşturulmamış.</p>
    </div>
    <!-- CREATE PLAN MODAL -->
    <dialog class="modal" :class="{ 'modal-open': createModalOpen }">
      <div class="modal-box max-w-2xl">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xl font-bold">Yeni Plan Oluştur</h3>

            <p class="mt-1 text-sm text-base-content/60">
              Yeni abonelik planının bilgilerini girin.
            </p>
          </div>

          <button
            type="button"
            class="btn btn-sm btn-circle btn-ghost"
            @click="closeCreateModal"
          >
            ✕
          </button>
        </div>

        <div class="mt-6 grid gap-4 md:grid-cols-2">
          <label class="form-control">
            <span class="label-text mb-2"> Plan Kodu </span>

            <input
              v-model="form.code"
              type="text"
              placeholder="BUSINESS"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Plan Adı </span>

            <input
              v-model="form.name"
              type="text"
              placeholder="Business"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control md:col-span-2">
            <span class="label-text mb-2"> Açıklama </span>

            <textarea
              v-model="form.description"
              class="textarea textarea-bordered min-h-24 w-full"
              placeholder="Plan açıklaması"
            />
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Aylık Fiyat </span>

            <input
              v-model.number="form.price_monthly"
              type="number"
              min="0"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Para Birimi </span>

            <select
              v-model="form.currency"
              class="select select-bordered w-full"
            >
              <option value="TRY">TRY</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Çalışan Limiti </span>

            <input
              v-model="form.max_users"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Takım Limiti </span>

            <input
              v-model="form.max_teams"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Müşteri Limiti </span>

            <input
              v-model="form.max_customers"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <span class="label-text mb-2"> Lead Limiti </span>

            <input
              v-model="form.max_leads"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>
        </div>

        <div class="modal-action">
          <button type="button" class="btn btn-ghost" @click="closeCreateModal">
            İptal
          </button>

          <button
            type="button"
            class="btn btn-primary"
            :disabled="saving"
            @click="createPlan"
          >
            <span v-if="saving" class="loading loading-spinner loading-sm" />

            Planı Oluştur
          </button>
        </div>
      </div>

      <button class="modal-backdrop" type="button" @click="closeCreateModal" />
    </dialog>
    <!-- EDIT PLAN MODAL -->
    <dialog class="modal" :class="{ 'modal-open': editModalOpen }">
      <div class="modal-box max-w-2xl">
        <!-- HEADER -->
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xl font-bold">Planı Düzenle</h3>

            <p class="mt-1 text-sm text-base-content/60">
              {{ selectedPlan?.name }} planının bilgilerini güncelleyin.
            </p>
          </div>

          <button
            type="button"
            class="btn btn-sm btn-circle btn-ghost"
            @click="closeEditModal"
          >
            ✕
          </button>
        </div>

        <!-- FORM -->
        <div class="mt-6 grid gap-4 md:grid-cols-2">
          <!-- CODE -->
          <label class="form-control">
            <span class="label-text mb-2"> Plan Kodu </span>

            <input
              v-model="form.code"
              type="text"
              class="input input-bordered w-full"
              disabled
            />
          </label>

          <!-- NAME -->
          <label class="form-control">
            <span class="label-text mb-2"> Plan Adı </span>

            <input
              v-model="form.name"
              type="text"
              class="input input-bordered w-full"
            />
          </label>

          <!-- DESCRIPTION -->
          <label class="form-control md:col-span-2">
            <span class="label-text mb-2"> Açıklama </span>

            <textarea
              v-model="form.description"
              class="textarea textarea-bordered min-h-24 w-full"
              placeholder="Plan açıklaması"
            />
          </label>

          <!-- PRICE -->
          <label class="form-control">
            <span class="label-text mb-2"> Aylık Fiyat </span>

            <input
              v-model.number="form.price_monthly"
              type="number"
              min="0"
              class="input input-bordered w-full"
            />
          </label>

          <!-- CURRENCY -->
          <label class="form-control">
            <span class="label-text mb-2"> Para Birimi </span>

            <select
              v-model="form.currency"
              class="select select-bordered w-full"
            >
              <option value="TRY">TRY</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <!-- USERS -->
          <label class="form-control">
            <span class="label-text mb-2"> Çalışan Limiti </span>

            <input
              v-model="form.max_users"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <!-- TEAMS -->
          <label class="form-control">
            <span class="label-text mb-2"> Takım Limiti </span>

            <input
              v-model="form.max_teams"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <!-- CUSTOMERS -->
          <label class="form-control">
            <span class="label-text mb-2"> Müşteri Limiti </span>

            <input
              v-model="form.max_customers"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <!-- LEADS -->
          <label class="form-control">
            <span class="label-text mb-2"> Lead Limiti </span>

            <input
              v-model="form.max_leads"
              type="number"
              min="0"
              placeholder="Boş = sınırsız"
              class="input input-bordered w-full"
            />
          </label>

          <!-- STATUS -->
          <label class="form-control md:col-span-2">
            <span class="label-text mb-2"> Plan Durumu </span>

            <select v-model="form.status" class="select select-bordered w-full">
              <option value="active">Aktif</option>

              <option value="inactive">Pasif</option>
            </select>
          </label>
        </div>

        <!-- ACTIONS -->
        <div class="modal-action">
          <button
            type="button"
            class="btn btn-ghost"
            :disabled="saving"
            @click="closeEditModal"
          >
            İptal
          </button>

          <button
            type="button"
            class="btn btn-primary"
            :disabled="saving"
            @click="updatePlan"
          >
            <span v-if="saving" class="loading loading-spinner loading-sm" />

            {{ saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet" }}
          </button>
        </div>
      </div>

      <!-- BACKDROP -->
      <button class="modal-backdrop" type="button" @click="closeEditModal" />
    </dialog>
  </section>
</template>

<style scoped>
.plans-page {
  width: 100%;
  max-width: 1650px;
  margin: 0 auto;
  padding: 8px 0 50px;
}

.plans-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;

  margin-bottom: 22px;
}

.plans-eyebrow {
  color: hsl(var(--p));
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.13em;
}

.plans-title {
  margin-top: 7px;
  font-size: 32px;
  font-weight: 900;
  letter-spacing: -0.03em;
}

.plans-subtitle {
  margin-top: 7px;
  color: hsl(var(--bc) / 0.55);
  font-size: 13px;
}

/* ANA PRICING KUTUSU */
.pricing-shell {
  position: relative;
  overflow: hidden;

  width: 100%;
  padding: 36px 40px 42px;

  border: 1px solid hsl(var(--bc) / 0.1);
  border-radius: 28px;

  background:
    radial-gradient(
      circle at 50% -15%,
      hsl(var(--p) / 0.16),
      transparent 38%
    ),
    linear-gradient(
      145deg,
      hsl(var(--b1) / 0.98),
      hsl(var(--b2) / 0.96)
    );

  box-shadow:
    0 24px 60px hsl(var(--bc) / 0.08),
    inset 0 1px 0 hsl(var(--bc) / 0.06);
}

.pricing-glow {
  position: absolute;
  pointer-events: none;
  border-radius: 999px;
  filter: blur(90px);
}

.pricing-glow-left {
  width: 260px;
  height: 260px;
  left: -90px;
  bottom: -100px;
  background: hsl(var(--s) / 0.13);
}

.pricing-glow-right {
  width: 300px;
  height: 300px;
  right: -110px;
  top: -100px;
  background: hsl(var(--p) / 0.16);
}

.pricing-heading {
  position: relative;
  z-index: 2;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;

  margin-bottom: 38px;
}

@media (max-width: 768px) {
  .pricing-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .pricing-heading .btn {
    width: 100%;
  }
}

.pricing-heading h2 {
  font-size: 28px;
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 1.15;
}

.pricing-heading p {
  margin-top: 6px;

  color: hsl(var(--bc) / 0.55);
  font-size: 12px;
}

/* 4 KART HER ZAMAN KONTROLLÜ */
.pricing-grid {
  position: relative;
  z-index: 2;

  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;

  width: 100%;
  max-width: 1450px;
  margin: 0 auto;

  align-items: center;
}

/* KART */
.pricing-card {
  position: relative;
  display: flex;
  min-height: 430px;
  flex-direction: column;
  padding: 28px 25px 22px;

  border: 3px solid rgba(148, 163, 184, 0.52);
  border-radius: 22px;

  background:
    linear-gradient(160deg, hsl(var(--b1) / 0.98), hsl(var(--b2) / 0.92));
  box-shadow:
    0 12px 28px hsl(var(--bc) / 0.07),
    inset 0 1px 0 hsl(var(--bc) / 0.08);

  transition:
    transform 520ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 420ms ease,
    box-shadow 520ms cubic-bezier(0.16, 1, 0.3, 1);

  will-change: transform;
}

.pricing-card:hover {
  transform: translateY(-5px);

  border-color: rgba(129, 140, 248, 0.95);

  box-shadow: 0 22px 50px hsl(var(--bc) / 0.15);
}

.pricing-card-enterprise {
  border-color: rgba(234, 179, 8, 0.78);
  background:
    radial-gradient(circle at 100% 0%, hsl(45 93% 47% / 0.1), transparent 35%),
    linear-gradient(160deg, hsl(var(--b1) / 0.98), hsl(var(--b2) / 0.92));
}

.pricing-card-enterprise:hover {
  border-color: rgba(250, 204, 21, 1);

  box-shadow: 0 24px 55px hsl(45 93% 47% / 0.12);
}

.pricing-card:hover .feature-check {
  transform: scale(1.06);
}

/* ÖNERİLEN PRO */
.pricing-card-featured {
  transform: translateY(-10px);
  border: 3px solid rgba(129, 140, 248, 1);
  background:
    radial-gradient(circle at 50% 0%, hsl(var(--p) / 0.2), transparent 42%),
    linear-gradient(160deg, hsl(var(--b1) / 1), hsl(var(--b2) / 0.94));
  box-shadow:
    0 24px 55px hsl(var(--p) / 0.16),
    inset 0 1px 0 hsl(var(--p) / 0.2);

  transition:
    transform 560ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 420ms ease,
    box-shadow 560ms cubic-bezier(0.16, 1, 0.3, 1);
}

.pricing-card-featured:hover {
  transform: translateY(-14px);

  box-shadow: 0 30px 70px rgba(99, 102, 241, 0.2);
}

.recommended-badge {
  position: absolute;
  right: 15px;
  top: 15px;

  min-height: 21px;
  height: 21px;

  padding: 0 9px;

  border-radius: 999px;

  font-size: 9px;
  font-weight: 800;
  gap: 3px;

  box-shadow: 0 5px 18px hsl(var(--p) / 0.25);
}

/* BAŞLIK */
.plan-top {
  min-height: 132px;
}

.plan-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.plan-name-row h3 {
  font-weight: 850;
  letter-spacing: -0.025em;
}

.enterprise-icon {
  display: flex;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  border: 1px solid hsl(45 93% 47% / 0.35);
  border-radius: 12px;

  background: hsl(45 93% 47% / 0.12);
  color: #eab308;
}

.plan-name-row h3 {
  font-size: 24px;
}

.plan-description {
  margin-top: 20px;
  min-height: 46px;

  font-size: 13px;
  line-height: 1.6;
}

.plan-price {
  min-height: 90px;
}

.price-line strong {
  font-size: 48px;
}

.enterprise-price {
  font-size: 36px;
}

.plan-code {
  display: block;
  margin-top: 4px;

  color: hsl(var(--p));
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.plan-code-enterprise {
  color: #eab308;
}

.plan-description {
  margin-top: 18px;

  min-height: 42px;

  color: hsl(var(--bc) / 0.56);

  font-size: 12px;
  line-height: 1.6;
}

/* FİYAT */
.plan-price {
  min-height: 78px;
}

.price-line strong {
  font-size: 42px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.04em;
}

.currency {
  margin-bottom: 5px;

  font-size: 15px;
  font-weight: 900;
}

.period {
  margin-bottom: 3px;
  color: hsl(var(--bc) / 0.45);
  font-size: 10px;
}

.enterprise-price {
  display: block;

  margin-top: 6px;

  font-size: 31px;
  font-weight: 900;
}

/* BUTON */
.plan-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
}

.plan-action,
.plan-delete-action {
  width: 100%;
  min-height: 44px;
  border-radius: 12px;
}

.plan-action {
  border: 1px solid rgba(148, 163, 184, 0.42);
  background: rgba(30, 41, 59, 0.58);
  color: #e2e8f0;

  transition:
    transform 350ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 300ms ease,
    border-color 300ms ease,
    box-shadow 350ms ease;
}

.plan-action:hover {
  transform: translateY(-1px);
  border-color: rgba(148, 163, 184, 0.75);
  background: rgba(51, 65, 85, 0.78);
}

.plan-delete-action {
  width: auto;
  padding: 0 14px;
  border: 1px solid rgba(248, 113, 113, 0.46);
  background: rgba(127, 29, 29, 0.2);
  color: #fca5a5;
}

.plan-delete-action:hover {
  border-color: rgba(248, 113, 113, 0.8);
  background: rgba(185, 28, 28, 0.32);
  color: #fecaca;
}

:global([data-theme="light"]) .plan-action {
  border-color: rgba(71, 85, 105, 0.32);
  background: rgba(248, 250, 252, 0.92);
  color: #334155;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
}

:global([data-theme="light"]) .plan-action:hover {
  border-color: rgba(79, 70, 229, 0.55);
  background: #ffffff;
  color: #312e81;
  box-shadow: 0 8px 18px rgba(79, 70, 229, 0.12);
}

:global([data-theme="light"]) .plan-delete-action {
  border-color: rgba(220, 38, 38, 0.32);
  background: rgba(254, 242, 242, 0.92);
  color: #b91c1c;
}

:global([data-theme="light"]) .plan-delete-action:hover {
  border-color: rgba(220, 38, 38, 0.62);
  background: #fee2e2;
  color: #991b1b;
}

.pricing-card-featured .plan-action {
  border-color: transparent;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  box-shadow: 0 8px 22px rgba(99, 102, 241, 0.24);
}

.pricing-card-featured .plan-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(99, 102, 241, 0.34);
}

:global([data-theme="light"]) .pricing-card-featured .plan-action {
  border-color: rgba(79, 70, 229, 0.25);
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #ffffff;
  box-shadow: 0 8px 22px rgba(79, 70, 229, 0.22);
}

:global([data-theme="light"]) .pricing-card-featured .plan-action:hover {
  border-color: rgba(67, 56, 202, 0.45);
  background: linear-gradient(135deg, #4338ca, #6d28d9);
  color: #ffffff;
}

/* FEATURES */
.plan-features {
  display: flex;
  flex-direction: column;
  margin-top: 24px;
  padding-top: 23px;
  gap: 16px;
  border-top: 1px solid hsl(var(--bc) / 0.1);
}

.feature-row {
  display: flex;
  align-items: center;
  gap: 11px;
  color: hsl(var(--bc) / 0.72);
  font-size: 12px;
}

.feature-check {
  display: flex;
  width: 22px;
  height: 22px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  border: 1px solid hsl(var(--bc) / 0.14);
  border-radius: 7px;
  color: hsl(var(--bc) / 0.62);
  background: hsl(var(--bc) / 0.06);

  transition:
    transform 420ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 300ms ease,
    border-color 300ms ease;
}

.feature-check-primary {
  border-color: hsl(var(--p));
  color: hsl(var(--p));
  background: hsl(var(--p) / 0.12);
}

.feature-check-enterprise {
  border-color: #eab308;
  color: #eab308;
  background: rgba(234, 179, 8, 0.08);
}

.plan-footer {
  margin-top: auto;
  padding-top: 15px;
}

/* EMPTY */
.pricing-empty {
  padding: 60px;

  border: 1px solid hsl(var(--bc) / 0.1);
  border-radius: 22px;

  text-align: center;

  background:
    radial-gradient(circle at 50% 0%, hsl(var(--p) / 0.1), transparent 45%),
    hsl(var(--b1));
}

.pricing-empty h2 {
  font-size: 20px;
  font-weight: 800;
}

.pricing-empty p {
  margin-top: 5px;
  color: hsl(var(--bc) / 0.5);
}

/* GİRİŞ ANİMASYONU */
@keyframes pricingEnter {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* RESPONSIVE */
@media (max-width: 1200px) {
  .pricing-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 760px;
  }

  .pricing-card-featured {
    transform: none;
  }

  .pricing-card-featured:hover {
    transform: translateY(-7px);
  }
}

@media (max-width: 700px) {
  .plans-page {
    padding-top: 8px;
  }

  .plans-header {
    align-items: stretch;
  }

  .pricing-shell {
    padding: 22px 16px;
  }

  .pricing-heading h2 {
    font-size: 24px;
  }

  .pricing-grid {
    grid-template-columns: 1fr;
  }

  .pricing-card,
  .pricing-card-featured {
    height: auto;
    min-height: 400px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pricing-card {
    animation: none;
    transition: none;
  }
}

/* Modal açıkken arka plan */
.modal {
  background: rgba(5, 8, 15, 0.48);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  transition:
    background 300ms ease,
    backdrop-filter 300ms ease;
}

/* Modal kutusu */
.modal-box {
  animation: modalEnter 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes modalEnter {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
