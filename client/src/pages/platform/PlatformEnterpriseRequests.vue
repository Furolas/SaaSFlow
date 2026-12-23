<script setup>
import { onMounted, ref, watch } from "vue";
import { useToast } from "vue-toastification";
import platformService from "@/services/platform.service";

import {
  Listbox,
  ListboxButton,
  ListboxOptions,
  ListboxOption,
} from "@headlessui/vue";

const pageSizes = [
  { label: "10 / sayfa", value: 10 },
  { label: "25 / sayfa", value: 25 },
  { label: "50 / sayfa", value: 50 },
];

const changePageSize = async (item) => {
  limit.value = item.value;
  currentPage.value = 1;

  await loadRequests();
};

import { ChevronDown, Check } from "lucide-vue-next";

const toast = useToast();

const loading = ref(true);
const requests = ref([]);

const detailModalOpen = ref(false);
const selectedRequest = ref(null);
const selectedStatus = ref("");
const updatingStatus = ref(false);

const contractModalOpen = ref(false);
const creatingContract = ref(false);
const createdContract = ref(null);
const activatingContract = ref(false);

const contractForm = ref({
  price_monthly: "",
  currency: "TRY",
  max_users: "",
  max_teams: "",
  max_customers: "",
  max_leads: "",
  starts_at: "",
  ends_at: "",
  notes: "",
});

const openDetailModal = (request) => {
  selectedRequest.value = request;
  selectedStatus.value = request.status;
  detailModalOpen.value = true;
};

const closeDetailModal = () => {
  detailModalOpen.value = false;
  selectedRequest.value = null;
};

const openContractModal = async () => {
  if (!selectedRequest.value) {
    return;
  }

  createdContract.value = null;

  contractForm.value = {
    price_monthly: "",
    currency: "TRY",
    max_users: "",
    max_teams: "",
    max_customers: "",
    max_leads: "",
    starts_at: "",
    ends_at: "",
    notes: "",
  };

  contractModalOpen.value = true;

  try {
    const response = await platformService.getEnterpriseContractByRequestId(
      selectedRequest.value.id,
    );

    if (response.data) {
      createdContract.value = response.data;

      contractForm.value = {
        price_monthly: response.data.price_monthly ?? "",
        currency: response.data.currency ?? "TRY",
        max_users: response.data.max_users ?? "",
        max_teams: response.data.max_teams ?? "",
        max_customers: response.data.max_customers ?? "",
        max_leads: response.data.max_leads ?? "",
        starts_at: response.data.starts_at
          ? response.data.starts_at.slice(0, 16)
          : "",
        ends_at: response.data.ends_at
          ? response.data.ends_at.slice(0, 16)
          : "",
        notes: response.data.notes ?? "",
      };
    }
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Enterprise sözleşmesi kontrol edilemedi.",
    );
  }
};

const closeContractModal = () => {
  if (creatingContract.value) {
    return;
  }

  contractModalOpen.value = false;
};

const createEnterpriseContract = async () => {
  if (!selectedRequest.value) {
    return;
  }

  const form = contractForm.value;

  if (
    !form.price_monthly ||
    !form.max_users ||
    !form.max_teams ||
    !form.max_customers ||
    !form.max_leads ||
    !form.starts_at ||
    !form.ends_at
  ) {
    toast.warning("Lütfen zorunlu sözleşme alanlarını doldurun.");
    return;
  }

  if (Number(form.price_monthly) <= 0) {
    toast.warning("Aylık fiyat 0'dan büyük olmalıdır.");
    return;
  }

  if (
    Number(form.max_users) <= 0 ||
    Number(form.max_teams) <= 0 ||
    Number(form.max_customers) <= 0 ||
    Number(form.max_leads) <= 0
  ) {
    toast.warning("Kullanım limitleri 0'dan büyük olmalıdır.");
    return;
  }

  const startsAt = new Date(form.starts_at);
  const endsAt = new Date(form.ends_at);

  if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
    toast.warning("Geçerli başlangıç ve bitiş tarihleri seçin.");
    return;
  }

  if (endsAt <= startsAt) {
    toast.warning("Bitiş tarihi başlangıç tarihinden sonra olmalıdır.");
    return;
  }
  creatingContract.value = true;

  try {
    const payload = {
      company_id: selectedRequest.value.company_id,
      enterprise_request_id: selectedRequest.value.id,

      price_monthly: Number(contractForm.value.price_monthly),
      currency: contractForm.value.currency,

      max_users: Number(contractForm.value.max_users),
      max_teams: Number(contractForm.value.max_teams),
      max_customers: Number(contractForm.value.max_customers),
      max_leads: Number(contractForm.value.max_leads),

      starts_at: new Date(contractForm.value.starts_at).toISOString(),
      ends_at: new Date(contractForm.value.ends_at).toISOString(),

      notes: contractForm.value.notes.trim() || null,
    };

    const response = await platformService.createEnterpriseContract(payload);

    createdContract.value = response.data;

    toast.success("Enterprise sözleşmesi taslak olarak oluşturuldu.");
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Enterprise sözleşmesi oluşturulamadı.",
    );
  } finally {
    creatingContract.value = false;
  }
};

const activateEnterpriseContract = async () => {
  if (!createdContract.value?.id) {
    toast.warning("Önce taslak sözleşme oluşturmalısınız.");
    return;
  }

  activatingContract.value = true;

  try {
    const response = await platformService.activateEnterpriseContract(
      createdContract.value.id,
    );

    toast.success("Enterprise sözleşmesi başarıyla etkinleştirildi.");

    contractModalOpen.value = false;
    detailModalOpen.value = false;

    createdContract.value = null;
    selectedRequest.value = null;

    await loadRequests();
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Enterprise sözleşmesi etkinleştirilemedi.",
    );
  } finally {
    activatingContract.value = false;
  }
};

const updateRequestStatus = async () => {
  if (!selectedRequest.value || !selectedStatus.value) {
    return;
  }

  if (selectedStatus.value === selectedRequest.value.status) {
    toast.info("Talep durumu zaten seçili durumda.");
    return;
  }

  updatingStatus.value = true;

  try {
    await platformService.updateEnterpriseRequestStatus(
      selectedRequest.value.id,
      selectedStatus.value,
    );

    selectedRequest.value.status = selectedStatus.value;

    toast.success("Enterprise talep durumu güncellendi.");

    await loadRequests();
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Enterprise talep durumu güncellenemedi.",
    );
  } finally {
    updatingStatus.value = false;
  }
};

const currentPage = ref(1);
const limit = ref(10);
const total = ref(0);
const totalPages = ref(1);

const search = ref("");
const status = ref("");

const loadRequests = async () => {
  loading.value = true;

  try {
    const response = await platformService.getEnterpriseRequests({
      page: currentPage.value,
      limit: limit.value,
      search: search.value.trim(),
      status: status.value || "",
    });

    requests.value = response.data?.requests ?? [];

    const pagination = response.data?.pagination;

    currentPage.value = pagination?.page ?? 1;
    total.value = pagination?.total ?? 0;
    totalPages.value = pagination?.totalPages ?? 1;
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Enterprise talepleri alınamadı.",
    );
  } finally {
    loading.value = false;
  }
};

const nextPage = async () => {
  if (currentPage.value >= totalPages.value) {
    return;
  }

  currentPage.value++;
  await loadRequests();
};

const prevPage = async () => {
  if (currentPage.value <= 1) {
    return;
  }

  currentPage.value--;
  await loadRequests();
};

const applyFilters = async () => {
  currentPage.value = 1;
  await loadRequests();
};

let searchTimeout;

watch(search, () => {
  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(async () => {
    currentPage.value = 1;
    await loadRequests();
  }, 400);
});

watch(status, async () => {
  currentPage.value = 1;
  await loadRequests();
});

const formatDate = (value) => {
  if (!value) return "-";

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
};

const statusLabel = (value) => {
  const labels = {
    pending: "Bekliyor",
    contacted: "İletişime Geçildi",
    approved: "Onaylandı",
    rejected: "Reddedildi",
  };

  return labels[value] ?? value;
};

const statusClass = (value) => {
  const classes = {
    pending: "badge-warning",
    contacted: "badge-info",
    approved: "badge-success",
    rejected: "badge-error",
  };

  return classes[value] ?? "badge-ghost";
};

onMounted(loadRequests);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <!-- HEADER -->
      <div>
        <h1 class="text-3xl font-bold">Enterprise Talepleri</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Şirketlerden gelen Enterprise plan iletişim taleplerini yönetin.
        </p>
      </div>

      <!-- FILTERS -->
      <div class="rounded-2xl border border-base-300 bg-base-100 p-5">
        <div class="flex flex-wrap gap-3">
          <input
            v-model="search"
            type="text"
            class="input input-bordered min-w-[280px] flex-1"
            placeholder="Şirket, yetkili veya e-posta ara..."
          />

          <select
            v-model="status"
            class="select select-bordered w-52 cursor-pointer"
          >
            <option value="">Tüm Durumlar</option>
            <option value="pending">Bekliyor</option>
            <option value="contacted">İletişime Geçildi</option>
            <option value="approved">Onaylandı</option>
            <option value="rejected">Reddedildi</option>
          </select>

          <button type="button" class="btn btn-primary" @click="applyFilters">
            Filtrele
          </button>
        </div>
      </div>

      <!-- LOADING -->
      <div v-if="loading" class="flex min-h-64 items-center justify-center">
        <span class="loading loading-spinner loading-lg" />
      </div>

      <!-- TABLE -->
      <div
        v-else
        class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
      >
        <div v-if="requests.length" class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Şirket</th>
                <th>Yetkili</th>
                <th>İletişim</th>
                <th>Çalışan</th>
                <th>Durum</th>
                <th>Tarih</th>
                <th class="text-right">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="request in requests"
                :key="request.id"
                class="transition-colors hover:bg-base-200/50"
              >
                <!-- COMPANY -->
                <td>
                  <div>
                    <p class="font-semibold">
                      {{ request.company?.name || "-" }}
                    </p>

                    <p class="mt-1 text-xs text-base-content/50">
                      Mevcut plan:
                      {{ request.company?.plan?.toUpperCase() || "-" }}
                    </p>
                  </div>
                </td>

                <!-- CONTACT -->
                <td>
                  <div>
                    <p class="font-medium">
                      {{ request.contact_name || "-" }}
                    </p>

                    <p class="mt-1 text-xs text-base-content/50">
                      Talep:
                      {{ request.requester?.full_name || "-" }}
                    </p>
                  </div>
                </td>

                <!-- CONTACT INFO -->
                <td>
                  <div class="space-y-1">
                    <p class="text-sm">
                      {{ request.contact_email || "-" }}
                    </p>

                    <p class="text-xs text-base-content/50">
                      {{ request.contact_phone || "-" }}
                    </p>
                  </div>
                </td>

                <!-- EMPLOYEE COUNT -->
                <td>
                  {{ request.employee_count ?? "-" }}
                </td>

                <!-- STATUS -->
                <td>
                  <span
                    :class="['badge badge-sm', statusClass(request.status)]"
                  >
                    {{ statusLabel(request.status) }}
                  </span>
                </td>

                <!-- DATE -->
                <td class="whitespace-nowrap">
                  {{ formatDate(request.created_at) }}
                </td>

                <!-- ACTION -->
                <td class="text-right">
                  <button
                    type="button"
                    class="btn btn-outline btn-sm"
                    @click="openDetailModal(request)"
                  >
                    Görüntüle
                  </button>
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
          <h3 class="font-semibold">Enterprise talebi bulunmuyor</h3>

          <p class="mt-2 text-sm text-base-content/50">
            Yeni talep oluşursa burada görünecek.
          </p>
        </div>
      </div>
      <!-- DETAIL MODAL -->
      <div
        v-if="detailModalOpen && selectedRequest"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <!-- BACKDROP -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-sm"
          @click="closeDetailModal"
        />

        <!-- MODAL -->
        <div
          class="relative z-10 w-full max-w-2xl rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <!-- HEADER -->
          <div
            class="flex items-start justify-between gap-4 border-b border-base-300 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold">Enterprise Talep Detayı</h2>

              <p class="mt-1 text-sm text-base-content/50">
                {{ selectedRequest.company?.name || "-" }}
              </p>
            </div>

            <button
              type="button"
              class="btn btn-sm btn-circle btn-outline"
              @click="closeDetailModal"
            >
              ✕
            </button>
          </div>

          <!-- CONTENT -->
          <div class="space-y-4 p-4 sm:p-6">
            <!-- STATUS -->
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="text-sm text-base-content/50">Talep Durumu</p>

                <div class="mt-2">
                  <span :class="['badge', statusClass(selectedRequest.status)]">
                    {{ statusLabel(selectedRequest.status) }}
                  </span>
                </div>
              </div>

              <div class="text-right">
                <p class="text-sm text-base-content/50">Talep Tarihi</p>

                <p class="mt-2 font-medium">
                  {{ formatDate(selectedRequest.created_at) }}
                </p>
              </div>
            </div>

            <!-- COMPANY -->
            <div class="rounded-xl border border-base-300 bg-base-200/40 p-5">
              <h3 class="font-semibold">Şirket Bilgileri</h3>

              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p class="text-xs text-base-content/50">Şirket</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.company?.name || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-base-content/50">Mevcut Plan</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.company?.plan?.toUpperCase() || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-base-content/50">Şirket E-posta</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.company?.email || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-base-content/50">Şirket Telefon</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.company?.phone || "-" }}
                  </p>
                </div>
              </div>
            </div>

            <!-- CONTACT -->
            <div>
              <h3 class="font-semibold">İletişim Bilgileri</h3>

              <div class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p class="text-xs text-base-content/50">Yetkili</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.contact_name || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-base-content/50">Çalışan Sayısı</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.employee_count ?? "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-base-content/50">E-posta</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.contact_email || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-xs text-base-content/50">Telefon</p>

                  <p class="mt-1 font-medium">
                    {{ selectedRequest.contact_phone || "-" }}
                  </p>
                </div>
              </div>
            </div>

            <!-- REQUESTER -->
            <div>
              <h3 class="font-semibold">Talebi Oluşturan</h3>

              <div class="mt-3">
                <p class="font-medium">
                  {{ selectedRequest.requester?.full_name || "-" }}
                </p>

                <p class="mt-1 text-sm text-base-content/50">
                  {{ selectedRequest.requester?.email || "-" }}
                </p>
              </div>
            </div>

            <!-- MESSAGE -->
            <div>
              <h3 class="font-semibold">Talep Notu</h3>

              <div
                class="mt-3 rounded-xl border border-base-300 bg-base-200/30 p-4 text-sm leading-6"
              >
                {{ selectedRequest.message || "Not bulunmuyor." }}
              </div>
            </div>
          </div>

          <!-- MODAL FOOTER -->
          <!-- MODAL FOOTER -->
          <div class="border-t border-base-300 bg-base-100 px-6 py-4">
            <div class="flex items-end gap-3">
              <!-- TALEP DURUMU -->
              <div class="min-w-0 flex-1">
                <label
                  class="mb-2 block text-sm font-medium text-base-content/60"
                >
                  Talep Durumu
                </label>

                <select
                  v-model="selectedStatus"
                  class="select select-bordered w-full cursor-pointer"
                  :disabled="updatingStatus"
                >
                  <option value="pending">Bekliyor</option>
                  <option value="contacted">İletişime Geçildi</option>
                  <option value="approved">Onaylandı</option>
                  <option value="rejected">Reddedildi</option>
                </select>
              </div>

              <!-- SÖZLEŞME OLUŞTUR -->
              <button
                type="button"
                class="btn btn-outline btn-primary shrink-0 whitespace-nowrap"
                :disabled="updatingStatus"
                @click="openContractModal"
              >
                Sözleşme Oluştur
              </button>

              <!-- KAPAT -->
              <button
                type="button"
                class="btn btn-outline shrink-0 whitespace-nowrap"
                :disabled="updatingStatus"
                @click="closeDetailModal"
              >
                Kapat
              </button>

              <!-- DURUMU GÜNCELLE -->
              <button
                type="button"
                class="btn btn-primary min-w-[150px] shrink-0 whitespace-nowrap"
                :disabled="
                  updatingStatus ||
                  !selectedStatus ||
                  selectedStatus === selectedRequest?.status
                "
                @click="updateRequestStatus"
              >
                <span
                  v-if="updatingStatus"
                  class="loading loading-spinner loading-sm"
                />

                {{ updatingStatus ? "Güncelleniyor..." : "Durumu Güncelle" }}
              </button>
            </div>
          </div>
        </div>
      </div>
      <!-- CONTRACT MODAL -->
      <div
        v-if="contractModalOpen && selectedRequest"
        class="fixed inset-0 z-[60] flex items-center justify-center p-4"
      >
        <!-- BACKDROP -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-sm"
          @click="closeContractModal"
        />

        <!-- MODAL -->
        <div
          class="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <!-- HEADER -->
          <div
            class="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-base-300 bg-base-100 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold">Enterprise Sözleşmesi Oluştur</h2>

              <p class="mt-1 text-sm text-base-content/50">
                {{ selectedRequest.company?.name || "-" }}
              </p>
            </div>

            <button
              type="button"
              class="btn btn-sm btn-circle btn-outline"
              :disabled="creatingContract"
              @click="closeContractModal"
            >
              ✕
            </button>
          </div>

          <!-- FORM -->
          <div class="space-y-6 p-6">
            <!-- PRICE -->
            <div>
              <h3 class="mb-4 font-semibold">Fiyatlandırma</h3>

              <div class="grid gap-4 sm:grid-cols-2">
                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Aylık Fiyat</span>

                  <input
                    v-model="contractForm.price_monthly"
                    type="number"
                    min="0"
                    step="0.01"
                    class="input input-bordered w-full"
                    placeholder="7500"
                  />
                </label>

                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Para Birimi</span>

                  <select
                    v-model="contractForm.currency"
                    class="select select-bordered w-full"
                  >
                    <option value="TRY">TRY</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </label>
              </div>
            </div>

            <!-- LIMITS -->
            <div>
              <h3 class="mb-4 font-semibold">Özel Kullanım Limitleri</h3>

              <div class="grid gap-4 sm:grid-cols-2">
                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Kullanıcı Limiti</span>

                  <input
                    v-model="contractForm.max_users"
                    type="number"
                    min="1"
                    class="input input-bordered w-full"
                    placeholder="100"
                  />
                </label>

                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Takım Limiti</span>

                  <input
                    v-model="contractForm.max_teams"
                    type="number"
                    min="1"
                    class="input input-bordered w-full"
                    placeholder="30"
                  />
                </label>

                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Müşteri Limiti</span>

                  <input
                    v-model="contractForm.max_customers"
                    type="number"
                    min="1"
                    class="input input-bordered w-full"
                    placeholder="20000"
                  />
                </label>

                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Lead Limiti</span>

                  <input
                    v-model="contractForm.max_leads"
                    type="number"
                    min="1"
                    class="input input-bordered w-full"
                    placeholder="10000"
                  />
                </label>
              </div>
            </div>

            <!-- DATES -->
            <div>
              <h3 class="mb-4 font-semibold">Sözleşme Süresi</h3>

              <div class="grid gap-4 sm:grid-cols-2">
                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Başlangıç Tarihi</span>

                  <input
                    v-model="contractForm.starts_at"
                    type="datetime-local"
                    class="input input-bordered w-full"
                  />
                </label>

                <label class="form-control">
                  <span class="mb-2 text-sm font-medium">Bitiş Tarihi</span>

                  <input
                    v-model="contractForm.ends_at"
                    type="datetime-local"
                    class="input input-bordered w-full"
                  />
                </label>
              </div>
            </div>

            <!-- NOTES -->
            <label class="form-control">
              <span class="mb-2 text-sm font-medium">Sözleşme Notu</span>

              <textarea
                v-model="contractForm.notes"
                class="textarea textarea-bordered min-h-28 w-full resize-y"
                placeholder="Enterprise anlaşmasıyla ilgili not..."
              />
            </label>
          </div>

          <!-- FOOTER -->
          <div
            class="sticky bottom-0 flex justify-end gap-3 border-t border-base-300 bg-base-100 px-6 py-5"
          >
            <button
              type="button"
              class="btn btn-outline"
              :disabled="creatingContract"
              @click="closeContractModal"
            >
              Kapat
            </button>

            <!-- TASLAK OLUŞTUR -->
            <button
              v-if="!createdContract"
              type="button"
              class="btn btn-primary"
              :disabled="creatingContract"
              @click="createEnterpriseContract"
            >
              <span
                v-if="creatingContract"
                class="loading loading-spinner loading-sm"
              />

              {{
                creatingContract
                  ? "Oluşturuluyor..."
                  : "Taslak Sözleşme Oluştur"
              }}
            </button>

            <!-- ENTERPRISE AKTİVE ET -->
            <button
              v-else
              type="button"
              class="btn btn-success"
              :disabled="activatingContract"
              @click="activateEnterpriseContract"
            >
              <span
                v-if="activatingContract"
                class="loading loading-spinner loading-sm"
              />

              {{
                activatingContract
                  ? "Etkinleştiriliyor..."
                  : "Enterprise'ı Etkinleştir"
              }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
  <!-- PAGINATION -->
  <div
    v-if="total > 0"
    class="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex items-center gap-3">
      <span class="text-sm text-base-content/60">
        Toplam {{ total }} talep
      </span>

      <Listbox
        :model-value="
          pageSizes.find((item) => item.value === limit) || pageSizes[0]
        "
        @update:model-value="changePageSize"
        v-slot="{ open }"
      >
        <div class="relative w-32">
          <ListboxButton
            class="flex h-9 w-full items-center justify-between rounded-lg border border-base-300 bg-base-100 px-3 text-sm font-medium transition-all duration-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 cursor-pointer"
          >
            <span>
              {{
                pageSizes.find((item) => item.value === limit)?.label ||
                "10 / sayfa"
              }}
            </span>

            <ChevronDown
              :size="15"
              class="text-base-content/50 transition-transform duration-200"
              :class="{ 'rotate-180': open }"
            />
          </ListboxButton>

          <transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="opacity-0 -translate-y-1 scale-[0.98]"
            enter-to-class="opacity-100 translate-y-0 scale-100"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 translate-y-0 scale-100"
            leave-to-class="opacity-0 -translate-y-1 scale-[0.98]"
          >
            <ListboxOptions
              class="absolute bottom-full z-50 mb-2 w-full rounded-xl border border-base-300 bg-base-100 p-1 shadow-lg focus:outline-none"
            >
              <ListboxOption
                v-for="item in pageSizes"
                :key="item.value"
                :value="item"
                v-slot="{ active, selected }"
              >
                <li
                  class="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors"
                  :class="active ? 'bg-base-200' : ''"
                >
                  <span>{{ item.label }}</span>

                  <Check v-if="selected" :size="14" class="text-primary" />
                </li>
              </ListboxOption>
            </ListboxOptions>
          </transition>
        </div>
      </Listbox>
    </div>

    <div class="flex items-center gap-2">
      <button
        type="button"
        class="btn btn-sm btn-outline"
        :disabled="currentPage <= 1"
        @click="prevPage"
      >
        Önceki
      </button>

      <div
        class="flex h-8 min-w-8 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-content"
      >
        {{ currentPage }} / {{ totalPages || 1 }}
      </div>

      <button
        type="button"
        class="btn btn-sm btn-outline"
        :disabled="currentPage >= totalPages"
        @click="nextPage"
      >
        Sonraki
      </button>
    </div>
  </div>
</template>
