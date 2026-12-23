<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import platformService from "@/services/platform.service";

const toast = useToast();

const loading = ref(true);
const subscriptions = ref([]);

const editModalOpen = ref(false);
const saving = ref(false);
const selectedSubscription = ref(null);

const plans = ref([]);

const createModalOpen = ref(false);
const creating = ref(false);

const companies = ref([]);

const createForm = ref({
  company_id: "",
  plan_id: "",
  status: "active",
  provider: "manual",
  external_id: "",
  current_period_start: "",
  current_period_end: "",
});

const editForm = ref({
  plan_id: "",
  status: "active",
  provider: "manual",
  external_id: null,
  current_period_start: "",
  current_period_end: "",
  cancel_at: null,
});

const loadSubscriptions = async () => {
  loading.value = true;

  try {
    const response = await platformService.getSubscriptions();

    subscriptions.value = response.data?.subscriptions ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Abonelikler alınamadı.");
  } finally {
    loading.value = false;
  }
};

const loadPlans = async () => {
  try {
    const response = await platformService.getPlans();

    plans.value = response.data ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Planlar alınamadı.");
  }
};

const loadCompanies = async () => {
  try {
    const response = await platformService.getCompanies({
      page: 1,
      limit: 100,
      status: "active",
    });

    companies.value = response.data?.companies ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Şirketler alınamadı.");
  }
};

const openCreateModal = () => {
  createForm.value = {
    company_id: "",
    plan_id: "",
    status: "active",
    provider: "manual",
    external_id: "",
    current_period_start: "",
    current_period_end: "",
  };

  createModalOpen.value = true;
};

const closeCreateModal = () => {
  createModalOpen.value = false;
};

const createSubscription = async () => {
  if (!createForm.value.company_id) {
    toast.error("Şirket seçmelisiniz.");
    return;
  }

  if (!createForm.value.plan_id) {
    toast.error("Plan seçmelisiniz.");
    return;
  }

  creating.value = true;

  try {
    const payload = {
      company_id: createForm.value.company_id,
      plan_id: createForm.value.plan_id,
      status: createForm.value.status,
      provider: createForm.value.provider?.trim() || "manual",

      external_id: createForm.value.external_id?.trim() || null,

      current_period_start: createForm.value.current_period_start
        ? `${createForm.value.current_period_start}T00:00:00.000Z`
        : null,

      current_period_end: createForm.value.current_period_end
        ? `${createForm.value.current_period_end}T00:00:00.000Z`
        : null,
    };

    await platformService.createSubscription(payload);

    toast.success("Abonelik başarıyla oluşturuldu.");

    closeCreateModal();

    await loadSubscriptions();
  } catch (error) {
    toast.error(error.response?.data?.message || "Abonelik oluşturulamadı.");
  } finally {
    creating.value = false;
  }
};

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
};

const statusLabel = (status) => {
  const labels = {
    trial: "Deneme",
    active: "Aktif",
    past_due: "Ödeme Gecikmiş",
    cancelled: "İptal",
  };

  return labels[status] ?? status;
};

const cancellingId = ref(null);

const cancelSubscription = async (subscription) => {
  if (subscription.status === "cancelled") {
    return;
  }

  const confirmed = window.confirm(
    `${subscription.company?.name || "Bu şirket"} aboneliğini iptal etmek istediğine emin misin?`,
  );

  if (!confirmed) {
    return;
  }

  cancellingId.value = subscription.id;

  try {
    await platformService.cancelSubscription(subscription.id);

    toast.success("Abonelik başarıyla iptal edildi.");

    await loadSubscriptions();
  } catch (error) {
    toast.error(error.response?.data?.message || "Abonelik iptal edilemedi.");
  } finally {
    cancellingId.value = null;
  }
};

const toDateInput = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  return date.toISOString().slice(0, 10);
};

const openEditModal = (subscription) => {
  selectedSubscription.value = subscription;

  editForm.value = {
    plan_id: subscription.plan_id || "",
    status: subscription.status || "active",
    provider: subscription.provider || "manual",
    external_id: subscription.external_id || null,
    current_period_start: toDateInput(subscription.current_period_start),
    current_period_end: toDateInput(subscription.current_period_end),
    cancel_at: subscription.cancel_at
      ? toDateInput(subscription.cancel_at)
      : null,
  };

  editModalOpen.value = true;
};

const closeEditModal = () => {
  editModalOpen.value = false;
  selectedSubscription.value = null;
};

const updateSubscription = async () => {
  if (!selectedSubscription.value?.id) {
    return;
  }

  saving.value = true;

  try {
    await platformService.updateSubscription(selectedSubscription.value.id, {
      plan_id: editForm.value.plan_id,

      status: editForm.value.status,

      provider: editForm.value.provider?.trim() || "manual",

      external_id: editForm.value.external_id?.trim() || null,

      current_period_start: editForm.value.current_period_start
        ? `${editForm.value.current_period_start}T00:00:00.000Z`
        : null,

      current_period_end: editForm.value.current_period_end
        ? `${editForm.value.current_period_end}T00:00:00.000Z`
        : null,

      cancel_at: editForm.value.cancel_at
        ? `${editForm.value.cancel_at}T00:00:00.000Z`
        : null,
    });

    toast.success("Abonelik başarıyla güncellendi.");

    closeEditModal();

    await loadSubscriptions();
  } catch (error) {
    toast.error(error.response?.data?.message || "Abonelik güncellenemedi.");
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  await Promise.all([loadSubscriptions(), loadPlans(), loadCompanies()]);
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold">Abonelikler</h1>

          <p class="mt-2 text-sm text-base-content/60">
            Şirketlerin aktif planlarını ve abonelik dönemlerini yönetin.
          </p>
        </div>

        <button type="button" class="btn btn-primary" @click="openCreateModal">
          + Yeni Abonelik
        </button>
      </div>

      <div v-if="loading" class="flex min-h-64 items-center justify-center">
        <span class="loading loading-spinner loading-lg" />
      </div>

      <div
        v-else
        class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
      >
        <div v-if="subscriptions.length" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Şirket</th>
                <th>Plan</th>
                <th>Durum</th>
                <th>Başlangıç</th>
                <th>Bitiş</th>
                <th>Provider</th>
                <th class="text-right">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="subscription in subscriptions"
                :key="subscription.id"
                class="transition-colors hover:bg-base-200/50"
              >
                <!-- ŞİRKET -->
                <td>
                  <div>
                    <p class="font-semibold">
                      {{ subscription.company?.name || "-" }}
                    </p>

                    <p class="mt-1 text-xs text-base-content/50">
                      {{ subscription.company?.email || "-" }}
                    </p>
                  </div>
                </td>

                <!-- PLAN -->
                <td>
                  <div>
                    <p class="font-semibold">
                      {{ subscription.plan?.name || "-" }}
                    </p>

                    <span class="text-xs font-semibold text-primary">
                      {{ subscription.plan?.code || "-" }}
                    </span>
                  </div>
                </td>

                <!-- STATUS -->
                <td>
                  <span
                    :class="[
                      'badge badge-sm',
                      subscription.status === 'active'
                        ? 'badge-success'
                        : subscription.status === 'trial'
                          ? 'badge-info'
                          : subscription.status === 'past_due'
                            ? 'badge-warning'
                            : 'badge-error',
                    ]"
                  >
                    {{ statusLabel(subscription.status) }}
                  </span>
                </td>

                <!-- BAŞLANGIÇ -->
                <td class="whitespace-nowrap">
                  {{ formatDate(subscription.current_period_start) }}
                </td>

                <!-- BİTİŞ -->
                <td class="whitespace-nowrap">
                  {{ formatDate(subscription.current_period_end) }}
                </td>

                <!-- PROVIDER -->
                <td>
                  <span class="badge badge-ghost badge-sm">
                    {{ subscription.provider || "manual" }}
                  </span>
                </td>

                <!-- ACTIONS -->
                <td>
                  <div class="flex justify-end gap-2">
                    <button
                      type="button"
                      class="btn btn-sm btn-ghost"
                      @click="openEditModal(subscription)"
                    >
                      Düzenle
                    </button>

                    <button
                      v-if="subscription.status !== 'cancelled'"
                      type="button"
                      class="btn btn-sm btn-ghost text-error"
                      :disabled="cancellingId === subscription.id"
                      @click="cancelSubscription(subscription)"
                    >
                      <span
                        v-if="cancellingId === subscription.id"
                        class="loading loading-spinner loading-xs"
                      />

                      {{
                        cancellingId === subscription.id
                          ? "İptal ediliyor..."
                          : "İptal Et"
                      }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- EMPTY -->
        <div
          v-else
          class="flex min-h-64 flex-col items-center justify-center p-8 text-center"
        >
          <h3 class="font-semibold">Henüz abonelik bulunmuyor</h3>

          <p class="mt-2 text-sm text-base-content/50">
            Şirketlere atanan abonelikler burada görüntülenecek.
          </p>
        </div>
      </div>

      <!-- CREATE SUBSCRIPTION MODAL -->
      <div
        v-if="createModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <!-- BACKDROP -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-sm"
          @click="closeCreateModal"
        />

        <!-- MODAL -->
        <div
          class="relative z-10 w-full max-w-2xl rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <!-- HEADER -->
          <div
            class="flex items-center justify-between border-b border-base-300 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold">Yeni Abonelik</h2>

              <p class="mt-1 text-sm text-base-content/50">
                Bir şirkete abonelik planı atayın.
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

          <!-- FORM -->
          <div class="grid gap-5 p-6 md:grid-cols-2">
            <!-- COMPANY -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Şirket </span>
              </div>

              <select
                v-model="createForm.company_id"
                class="select select-bordered w-full"
              >
                <option disabled value="">Şirket seçin</option>

                <option
                  v-for="company in companies"
                  :key="company.id"
                  :value="company.id"
                >
                  {{ company.name }}
                </option>
              </select>
            </label>

            <!-- PLAN -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Plan </span>
              </div>

              <select
                v-model="createForm.plan_id"
                class="select select-bordered w-full"
              >
                <option disabled value="">Plan seçin</option>

                <option
                  v-for="plan in plans"
                  :key="plan.id"
                  :value="plan.id"
                  :disabled="plan.status !== 'active'"
                >
                  {{ plan.name }} — {{ plan.code }}
                </option>
              </select>
            </label>

            <!-- STATUS -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Durum </span>
              </div>

              <select
                v-model="createForm.status"
                class="select select-bordered w-full"
              >
                <option value="trial">Deneme</option>

                <option value="active">Aktif</option>

                <option value="past_due">Ödeme Gecikmiş</option>
              </select>
            </label>

            <!-- PROVIDER -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Provider </span>
              </div>

              <input
                v-model="createForm.provider"
                type="text"
                class="input input-bordered w-full"
                placeholder="manual"
              />
            </label>

            <!-- START -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Dönem Başlangıcı </span>
              </div>

              <input
                v-model="createForm.current_period_start"
                type="date"
                class="input input-bordered w-full"
              />
            </label>

            <!-- END -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Dönem Bitişi </span>
              </div>

              <input
                v-model="createForm.current_period_end"
                type="date"
                class="input input-bordered w-full"
              />
            </label>

            <!-- EXTERNAL ID -->
            <label class="form-control md:col-span-2">
              <div class="label">
                <span class="label-text font-medium"> External ID </span>
              </div>

              <input
                v-model="createForm.external_id"
                type="text"
                class="input input-bordered w-full"
                placeholder="Opsiyonel"
              />
            </label>
          </div>

          <!-- FOOTER -->
          <div
            class="flex justify-end gap-3 border-t border-base-300 px-6 py-5"
          >
            <button
              type="button"
              class="btn btn-ghost"
              :disabled="creating"
              @click="closeCreateModal"
            >
              Vazgeç
            </button>

            <button
              type="button"
              class="btn btn-primary"
              :disabled="
                creating || !createForm.company_id || !createForm.plan_id
              "
              @click="createSubscription"
            >
              <span
                v-if="creating"
                class="loading loading-spinner loading-sm"
              />

              {{ creating ? "Oluşturuluyor..." : "Abonelik Oluştur" }}
            </button>
          </div>
        </div>
      </div>
      <!-- EDIT SUBSCRIPTION MODAL -->
      <div
        v-if="editModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <!-- BACKDROP -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-sm"
          @click="closeEditModal"
        />

        <!-- MODAL -->
        <div
          class="relative z-10 w-full max-w-2xl rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <!-- HEADER -->
          <div
            class="flex items-center justify-between border-b border-base-300 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold">Aboneliği Düzenle</h2>

              <p class="mt-1 text-sm text-base-content/50">
                {{ selectedSubscription?.company?.name }}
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
          <div class="grid gap-5 p-6 md:grid-cols-2">
            <!-- PLAN -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Plan </span>
              </div>

              <select
                v-model="editForm.plan_id"
                class="select select-bordered w-full"
              >
                <option disabled value="">Plan seçin</option>

                <option v-for="plan in plans" :key="plan.id" :value="plan.id">
                  {{ plan.name }}
                  — {{ plan.code }}
                </option>
              </select>
            </label>

            <!-- STATUS -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Durum </span>
              </div>

              <select
                v-model="editForm.status"
                class="select select-bordered w-full"
              >
                <option value="trial">Deneme</option>

                <option value="active">Aktif</option>

                <option value="past_due">Ödeme Gecikmiş</option>

                <option value="cancelled">İptal</option>
              </select>
            </label>

            <!-- START -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Dönem Başlangıcı </span>
              </div>

              <input
                v-model="editForm.current_period_start"
                type="date"
                class="input input-bordered w-full"
              />
            </label>

            <!-- END -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Dönem Bitişi </span>
              </div>

              <input
                v-model="editForm.current_period_end"
                type="date"
                class="input input-bordered w-full"
              />
            </label>

            <!-- PROVIDER -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Provider </span>
              </div>

              <input
                v-model="editForm.provider"
                type="text"
                class="input input-bordered w-full"
                placeholder="manual"
              />
            </label>

            <!-- EXTERNAL ID -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> External ID </span>
              </div>

              <input
                v-model="editForm.external_id"
                type="text"
                class="input input-bordered w-full"
                placeholder="Opsiyonel"
              />
            </label>
          </div>

          <!-- FOOTER -->
          <div
            class="flex justify-end gap-3 border-t border-base-300 px-6 py-5"
          >
            <button
              type="button"
              class="btn btn-ghost"
              :disabled="saving"
              @click="closeEditModal"
            >
              Vazgeç
            </button>

            <button
              type="button"
              class="btn btn-primary"
              :disabled="saving || !editForm.plan_id"
              @click="updateSubscription"
            >
              <span v-if="saving" class="loading loading-spinner loading-sm" />

              {{ saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet" }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
