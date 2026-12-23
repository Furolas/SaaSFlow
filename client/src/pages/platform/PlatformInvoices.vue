<script setup>
import { computed, onMounted, ref } from "vue";
import { useToast } from "vue-toastification";
import { formatDate as formatDateUtil } from "@/utils/date.js";

import { useAppStore } from "@/stores/app.js";

import platformService from "@/services/platform.service";

const toast = useToast();
const appStore = useAppStore();

const loading = ref(true);
const invoices = ref([]);

const createModalOpen = ref(false);
const creating = ref(false);

const companies = ref([]);
const subscriptions = ref([]);

const editModalOpen = ref(false);
const updating = ref(false);
const selectedInvoice = ref(null);

const statusModalOpen = ref(false);
const selectedStatusInvoice = ref(null);

const editForm = ref({
  subtotal: 0,
  tax_amount: 0,
  issued_at: "",
  due_at: "",
  notes: "",
});

const formatDate = (value) => {
  return formatDateUtil(value, {
    timeZone: appStore.timezone,
  });
};

const toDateInput = (value) => {
  if (!value) {
    return "";
  }

  return value.slice(0, 10);
};

const submitStatusChange = async (status) => {
  if (!selectedStatusInvoice.value) {
    return;
  }

  await changeInvoiceStatus(selectedStatusInvoice.value, status);

  closeStatusModal();
};

const openEditModal = (invoice) => {
  selectedInvoice.value = invoice;

  editForm.value = {
    subtotal: Number(invoice.subtotal || 0),
    tax_amount: Number(invoice.tax_amount || 0),
    issued_at: toDateInput(invoice.issued_at),
    due_at: toDateInput(invoice.due_at),
    notes: invoice.notes || "",
  };

  editModalOpen.value = true;
};

const calculatedEditTotal = computed(() => {
  const subtotal = Number(editForm.value.subtotal || 0);
  const tax = Number(editForm.value.tax_amount || 0);

  return Number((subtotal + tax).toFixed(2));
});

const closeEditModal = () => {
  editModalOpen.value = false;
  selectedInvoice.value = null;
};

const updateInvoice = async () => {
  if (!selectedInvoice.value?.id) {
    return;
  }

  updating.value = true;

  try {
    const payload = {
      subtotal: Number(editForm.value.subtotal || 0),

      tax_amount: Number(editForm.value.tax_amount || 0),

      total_amount: calculatedEditTotal.value,

      issued_at: editForm.value.issued_at
        ? `${editForm.value.issued_at}T00:00:00.000Z`
        : null,

      due_at: editForm.value.due_at
        ? `${editForm.value.due_at}T00:00:00.000Z`
        : null,

      notes: editForm.value.notes?.trim() || null,
    };

    await platformService.updateInvoice(selectedInvoice.value.id, payload);

    toast.success("Fatura başarıyla güncellendi.");

    closeEditModal();

    await loadInvoices();
  } catch (error) {
    toast.error(error.response?.data?.message || "Fatura güncellenemedi.");
  } finally {
    updating.value = false;
  }
};

const openStatusModal = (invoice) => {
  selectedStatusInvoice.value = invoice;
  statusModalOpen.value = true;
};

const closeStatusModal = () => {
  statusModalOpen.value = false;
  selectedStatusInvoice.value = null;
};

const changingStatusId = ref(null);

const changeInvoiceStatus = async (invoice, status) => {
  if (!invoice?.id) {
    return;
  }
  if (status === "void") {
    const confirmed = window.confirm(
      `${invoice.invoice_number} numaralı faturayı iptal etmek istediğinize emin misiniz?`,
    );

    if (!confirmed) {
      return;
    }
  }

  changingStatusId.value = invoice.id;

  try {
    await platformService.updateInvoiceStatus(invoice.id, status);

    toast.success(`Fatura durumu "${statusLabel(status)}" olarak güncellendi.`);

    await loadInvoices();
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Fatura durumu güncellenemedi.",
    );
  } finally {
    changingStatusId.value = null;
  }
};

const createForm = ref({
  company_id: "",
  subscription_id: "",
  provider: "manual",
  status: "open",
  currency: "TRY",
  subtotal: 0,
  tax_amount: 0,
  notes: "",
});

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

const filters = ref({
  search: "",
  status: "",
  company_id: "",
});

const loadInvoices = async () => {
  loading.value = true;

  try {
    const response = await platformService.getInvoices({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: filters.value.search,
      status: filters.value.status,
      companyId: filters.value.companyId,
    });

    invoices.value = response.data?.invoices ?? [];

    pagination.value = {
      ...pagination.value,
      ...(response.data?.pagination ?? {}),
    };
  } catch (error) {
    toast.error(error.response?.data?.message || "Faturalar alınamadı.");
  } finally {
    loading.value = false;
  }
};

const createInvoice = async () => {
  if (!createForm.value.company_id) {
    toast.error("Şirket seçmelisiniz.");
    return;
  }

  creating.value = true;

  try {
    const payload = {
      company_id: createForm.value.company_id,

      subscription_id: createForm.value.subscription_id || null,

      provider: createForm.value.provider?.trim() || "manual",

      status: createForm.value.status,

      currency: createForm.value.currency,

      subtotal: Number(createForm.value.subtotal || 0),

      tax_amount: Number(createForm.value.tax_amount || 0),

      total_amount: calculatedTotal.value,

      notes: createForm.value.notes?.trim() || null,
    };

    await platformService.createInvoice(payload);

    toast.success("Fatura başarıyla oluşturuldu.");

    closeCreateModal();

    await loadInvoices();
  } catch (error) {
    toast.error(error.response?.data?.message || "Fatura oluşturulamadı.");
  } finally {
    creating.value = false;
  }
};

const calculatedTotal = computed(() => {
  const subtotal = Number(createForm.value.subtotal || 0);
  const tax = Number(createForm.value.tax_amount || 0);

  return Number((subtotal + tax).toFixed(2));
});

const loadCompanies = async () => {
  try {
    const response = await platformService.getCompanies({
      page: 1,
      limit: 100,
    });

    companies.value = response.data?.companies ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Şirketler alınamadı.");
  }
};

const loadSubscriptions = async () => {
  try {
    const response = await platformService.getSubscriptions({
      page: 1,
      limit: 100,
    });

    subscriptions.value = response.data?.subscriptions ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Abonelikler alınamadı.");
  }
};

const openCreateModal = () => {
  createForm.value = {
    company_id: "",
    subscription_id: "",
    invoice_number: "",
    provider: "manual",
    status: "open",
    currency: appStore.currency,
    subtotal: 0,
    tax_amount: 0,
    issued_at: "",
    due_at: "",
    notes: "",
  };

  createModalOpen.value = true;
};

const closeCreateModal = () => {
  createModalOpen.value = false;
};

const filteredSubscriptions = computed(() => {
  if (!createForm.value.company_id) {
    return [];
  }

  return subscriptions.value.filter(
    (subscription) =>
      subscription.company_id === createForm.value.company_id &&
      ["trial", "active", "past_due"].includes(subscription.status),
  );
});

const formatMoney = (value, currency = "TRY") => {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

const statusLabel = (status) => {
  const labels = {
    draft: "Taslak",
    open: "Açık",
    paid: "Ödendi",
    overdue: "Gecikmiş",
    void: "İptal",
  };

  return labels[status] ?? status;
};

const statusClass = (status) => {
  const classes = {
    draft: "badge-ghost",
    open: "badge-info",
    paid: "badge-success",
    overdue: "badge-warning",
    void: "badge-error",
  };

  return classes[status] ?? "badge-ghost";
};

const applyFilters = () => {
  pagination.value.page = 1;
  loadInvoices();
};

const clearFilters = () => {
  filters.value = {
    search: "",
    status: "",
    company_id: "",
  };

  pagination.value.page = 1;
  loadInvoices();
};

const previousPage = () => {
  if (!pagination.value.hasPreviousPage) {
    return;
  }

  pagination.value.page -= 1;
  loadInvoices();
};

const nextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  loadInvoices();
};

onMounted(async () => {
  await Promise.all([
    appStore.loadPlatformSettings(),
    loadInvoices(),
    loadCompanies(),
    loadSubscriptions(),
  ]);
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <!-- HEADER -->
      <div class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold">Faturalar</h1>

          <p class="mt-2 text-sm text-base-content/60">
            Platform faturalarını görüntüleyin ve yönetin.
          </p>
        </div>

        <button type="button" class="btn btn-primary" @click="openCreateModal">
          + Yeni Fatura
        </button>
      </div>

      <!-- FILTERS -->
      <div
        class="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 lg:flex-row"
      >
        <input
          v-model="filters.search"
          type="text"
          class="input input-bordered flex-1"
          placeholder="Fatura numarası ara..."
          @keyup.enter="applyFilters"
        />

        <select
          v-model="filters.companyId"
          class="select select-bordered w-full lg:w-60"
        >
          <option value="">Tüm Şirketler</option>

          <option
            v-for="company in companies"
            :key="company.id"
            :value="company.id"
          >
            {{ company.name }}
          </option>
        </select>

        <select
          v-model="filters.status"
          class="select select-bordered w-full lg:w-52"
        >
          <option value="">Tüm Durumlar</option>
          <option value="draft">Taslak</option>
          <option value="open">Açık</option>
          <option value="paid">Ödendi</option>
          <option value="overdue">Gecikmiş</option>
          <option value="void">İptal</option>
        </select>

        <button type="button" class="btn btn-primary" @click="applyFilters">
          Filtrele
        </button>

        <button type="button" class="btn btn-ghost" @click="clearFilters">
          Temizle
        </button>
      </div>

      <!-- LOADING -->
      <div v-if="loading" class="flex min-h-64 items-center justify-center">
        <span class="loading loading-spinner loading-lg" />
      </div>

      <!-- TABLE -->
      <div
        v-else-if="invoices.length"
        class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
      >
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Fatura</th>
                <th>Şirket</th>
                <th>Durum</th>
                <th>Tutar</th>
                <th>Düzenlenme</th>
                <th>Vade</th>
                <th>Ödeme</th>
                <th class="text-center">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="invoice in invoices" :key="invoice.id">
                <td>
                  <div class="font-semibold">
                    {{ invoice.invoice_number }}
                  </div>

                  <div class="mt-1 text-xs text-base-content/50">
                    {{ invoice.provider }}
                  </div>
                </td>

                <td>
                  <div class="font-medium">
                    {{ invoice.company?.name || "—" }}
                  </div>

                  <div class="mt-1 text-xs text-base-content/50">
                    {{ invoice.company?.email || "—" }}
                  </div>
                </td>

                <td>
                  <span
                    :class="['badge badge-sm', statusClass(invoice.status)]"
                  >
                    {{ statusLabel(invoice.status) }}
                  </span>
                </td>

                <td class="font-semibold">
                  {{ formatMoney(invoice.total_amount, invoice.currency) }}
                </td>

                <td>
                  {{ formatDate(invoice.issued_at) }}
                </td>

                <td>
                  {{ formatDate(invoice.due_at) }}
                </td>

                <td>
                  {{ formatDate(invoice.paid_at) }}
                </td>

                <td class="text-center">
                  <div class="flex items-center justify-center gap-2">
                    <!-- EDIT -->
                    <button
                      type="button"
                      class="btn btn-sm btn-ghost"
                      @click="openEditModal(invoice)"
                    >
                      Düzenle
                    </button>

                    <!-- STATUS -->
                    <button
                      type="button"
                      class="btn btn-sm btn-outline"
                      :disabled="changingStatusId === invoice.id"
                      @click="openStatusModal(invoice)"
                    >
                      <span
                        v-if="changingStatusId === invoice.id"
                        class="loading loading-spinner loading-xs"
                      />

                      <span v-else> Durum </span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- PAGINATION -->
        <div
          class="flex items-center justify-between border-t border-base-300 px-5 py-4"
        >
          <span class="text-sm text-base-content/60">
            Toplam {{ pagination.total }} fatura
          </span>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              :disabled="!pagination.hasPreviousPage"
              @click="previousPage"
            >
              Önceki
            </button>

            <span class="px-2 text-sm">
              {{ pagination.page }}
              /
              {{ pagination.totalPages || 1 }}
            </span>

            <button
              type="button"
              class="btn btn-sm btn-ghost"
              :disabled="!pagination.hasNextPage"
              @click="nextPage"
            >
              Sonraki
            </button>
          </div>
        </div>
      </div>

      <!-- EMPTY -->
      <div
        v-else
        class="rounded-2xl border border-base-300 bg-base-100 p-10 text-center"
      >
        <h2 class="text-lg font-semibold">Fatura bulunamadı</h2>

        <p class="mt-2 text-sm text-base-content/50">
          Filtrelere uygun herhangi bir fatura bulunmuyor.
        </p>
      </div>
      <!-- CREATE INVOICE MODAL -->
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
          class="relative z-10 w-full max-w-3xl rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <!-- HEADER -->
          <div
            class="flex items-center justify-between border-b border-base-300 px-6 py-5"
          >
            <div>
              <h2 class="text-xl font-bold">Yeni Fatura</h2>

              <p class="mt-1 text-sm text-base-content/50">
                Şirket için yeni bir fatura oluşturun.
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

            <!-- SUBSCRIPTION -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Abonelik </span>
              </div>

              <select
                v-model="createForm.subscription_id"
                class="select select-bordered w-full"
                :disabled="!createForm.company_id"
              >
                <option value="">Abonelik yok</option>

                <option
                  v-for="subscription in filteredSubscriptions"
                  :key="subscription.id"
                  :value="subscription.id"
                >
                  {{ subscription.plan?.name || "Plan" }}
                  — {{ subscription.status }}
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
                <option value="draft">Taslak</option>
                <option value="open">Açık</option>
              </select>
            </label>

            <!-- SUBTOTAL -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Ara Toplam </span>
              </div>

              <input
                v-model.number="createForm.subtotal"
                type="number"
                min="0"
                step="0.01"
                class="input input-bordered w-full"
              />
            </label>

            <!-- TAX -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Vergi </span>
              </div>

              <input
                v-model.number="createForm.tax_amount"
                type="number"
                min="0"
                step="0.01"
                class="input input-bordered w-full"
              />
            </label>

            <!-- TOTAL -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Toplam Tutar </span>
              </div>

              <input
                :value="calculatedTotal"
                type="number"
                class="input input-bordered w-full"
                readonly
              />
            </label>

            <!-- CURRENCY -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Para Birimi </span>
              </div>

              <select
                v-model="createForm.currency"
                class="select select-bordered w-full"
              >
                <option value="TRY">TRY</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </label>

            <!-- ISSUED -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Düzenlenme Tarihi </span>
              </div>

              <input
                v-model="createForm.issued_at"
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
                v-model="createForm.provider"
                type="text"
                class="input input-bordered w-full"
                placeholder="manual"
              />
            </label>

            <!-- NOTES -->
            <label class="form-control md:col-span-2">
              <div class="label">
                <span class="label-text font-medium"> Notlar </span>
              </div>

              <textarea
                v-model="createForm.notes"
                class="textarea textarea-bordered min-h-24 w-full"
                placeholder="Fatura notu..."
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
              :disabled="creating || !createForm.company_id"
              @click="createInvoice"
            >
              <span
                v-if="creating"
                class="loading loading-spinner loading-sm"
              />

              {{ creating ? "Oluşturuluyor..." : "Fatura Oluştur" }}
            </button>
          </div>
        </div>
      </div>
      <!-- EDIT INVOICE MODAL -->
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
              <h2 class="text-xl font-bold">Faturayı Düzenle</h2>

              <p class="mt-1 text-sm text-base-content/50">
                {{ selectedInvoice?.invoice_number }}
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
            <!-- SUBTOTAL -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Ara Toplam </span>
              </div>

              <input
                v-model.number="editForm.subtotal"
                type="number"
                min="0"
                max="9999999999.99"
                step="0.01"
                class="input input-bordered w-full"
              />
            </label>

            <!-- TAX -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Vergi </span>
              </div>

              <input
                v-model.number="editForm.tax_amount"
                type="number"
                min="0"
                max="9999999999.99"
                step="0.01"
                class="input input-bordered w-full"
              />
            </label>

            <!-- TOTAL -->
            <label class="form-control md:col-span-2">
              <div class="label">
                <span class="label-text font-medium"> Toplam Tutar </span>
              </div>

              <input
                :value="calculatedEditTotal"
                type="number"
                class="input input-bordered w-full"
                readonly
              />
            </label>

            <!-- DUE DATE -->
            <label class="form-control">
              <div class="label">
                <span class="label-text font-medium"> Vade Tarihi </span>
              </div>

              <input
                v-model="editForm.due_at"
                type="date"
                class="input input-bordered w-full"
              />
            </label>

            <!-- NOTES -->
            <label class="form-control md:col-span-2">
              <div class="label">
                <span class="label-text font-medium"> Notlar </span>
              </div>

              <textarea
                v-model="editForm.notes"
                class="textarea textarea-bordered min-h-24 w-full"
                placeholder="Fatura notu..."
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
              :disabled="updating"
              @click="closeEditModal"
            >
              Vazgeç
            </button>

            <button
              type="button"
              class="btn btn-primary"
              :disabled="updating"
              @click="updateInvoice"
            >
              <span
                v-if="updating"
                class="loading loading-spinner loading-sm"
              />

              {{ updating ? "Kaydediliyor..." : "Değişiklikleri Kaydet" }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>

  <!-- STATUS MODAL -->
  <div
    v-if="statusModalOpen && selectedStatusInvoice"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    @click.self="closeStatusModal"
  >
    <div
      class="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
    >
      <!-- HEADER -->
      <div
        class="flex items-center justify-between border-b border-base-300 px-6 py-4"
      >
        <div>
          <h3 class="text-lg font-semibold">Fatura Durumu</h3>

          <p class="mt-1 text-sm opacity-60">
            {{ selectedStatusInvoice.invoice_number }}
          </p>
        </div>

        <button
          type="button"
          class="btn btn-sm btn-circle btn-ghost"
          @click="closeStatusModal"
        >
          ✕
        </button>
      </div>

      <!-- CONTENT -->
      <div class="p-6">
        <p class="mb-4 text-sm opacity-70">Faturanın yeni durumunu seçin.</p>

        <div class="grid grid-cols-2 gap-3">
          <button
            type="button"
            class="btn btn-outline"
            :disabled="selectedStatusInvoice.status === 'draft'"
            @click="submitStatusChange('draft')"
          >
            Taslak
          </button>

          <button
            type="button"
            class="btn btn-outline"
            :disabled="selectedStatusInvoice.status === 'open'"
            @click="submitStatusChange('open')"
          >
            Açık
          </button>

          <button
            type="button"
            class="btn btn-success btn-outline"
            :disabled="selectedStatusInvoice.status === 'paid'"
            @click="submitStatusChange('paid')"
          >
            Ödendi
          </button>

          <button
            type="button"
            class="btn btn-warning btn-outline"
            :disabled="selectedStatusInvoice.status === 'overdue'"
            @click="submitStatusChange('overdue')"
          >
            Gecikmiş
          </button>

          <button
            type="button"
            class="btn btn-error btn-outline col-span-2"
            :disabled="selectedStatusInvoice.status === 'void'"
            @click="submitStatusChange('void')"
          >
            İptal
          </button>
        </div>
      </div>

      <!-- FOOTER -->
      <div class="flex justify-end border-t border-base-300 px-6 py-4">
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          @click="closeStatusModal"
        >
          Kapat
        </button>
      </div>
    </div>
  </div>
</template>
