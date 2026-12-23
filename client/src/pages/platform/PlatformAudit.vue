<script setup>
import { computed, onMounted, ref } from "vue";
import { useToast } from "vue-toastification";
import { formatDate as formatDateUtil } from "@/utils/date.js";
import { useAppStore } from "@/stores/app.js";

import platformService from "@/services/platform.service";

const toast = useToast();
const appStore = useAppStore();

const companies = ref([]);

const loading = ref(false);
const logs = ref([]);

const selectedLog = ref(null);
const detailModalOpen = ref(false);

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
  action: "",
  entity: "",
  companyId: "",
  createdFrom: "",
  createdTo: "",
  sortOrder: "desc",
});

const loadAuditLogs = async () => {
  loading.value = true;

  try {
    const response = await platformService.getAuditLogs({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: filters.value.search,
      action: filters.value.action,
      entity: filters.value.entity,
      companyId: filters.value.companyId,
      createdFrom: filters.value.createdFrom,
      createdTo: filters.value.createdTo,
      sortOrder: filters.value.sortOrder,
    });

    logs.value = response.data?.logs ?? [];

    pagination.value = {
      ...pagination.value,
      ...(response.data?.pagination ?? {}),
    };
  } catch (error) {
    toast.error(error.response?.data?.message || "Audit kayıtları alınamadı.");
  } finally {
    loading.value = false;
  }
};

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

const applyFilters = () => {
  pagination.value.page = 1;
  loadAuditLogs();
};

const clearFilters = () => {
  filters.value = {
    search: "",
    action: "",
    entity: "",
    createdFrom: "",
    createdTo: "",
    sortOrder: "desc",
    companyId: "",
  };

  pagination.value.page = 1;

  loadAuditLogs();
};

const previousPage = () => {
  if (!pagination.value.hasPreviousPage) {
    return;
  }

  pagination.value.page -= 1;
  loadAuditLogs();
};

const nextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  loadAuditLogs();
};

const goToPage = (page) => {
  if (
    page < 1 ||
    page > pagination.value.totalPages ||
    page === pagination.value.page
  ) {
    return;
  }

  pagination.value.page = page;
  loadAuditLogs();
};

const changeLimit = () => {
  pagination.value.page = 1;
  loadAuditLogs();
};

const visiblePages = computed(() => {
  const total = pagination.value.totalPages;
  const current = pagination.value.page;

  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  let start = Math.max(1, current - 2);
  let end = Math.min(total, start + 4);

  if (end - start < 4) {
    start = Math.max(1, end - 4);
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
});

const formatDate = (value) => {
  return formatDateUtil(value, {
    timeZone: appStore.timezone,
    includeTime: true,
  });
};

const actionClass = (action) => {
  const classes = {
    CREATE: "badge-success",
    ADD_MEMBER: "badge-success",
    RESTORE: "badge-info",

    UPDATE: "badge-info",
    STATUS_UPDATE: "badge-warning",

    DELETE: "badge-error",
    REMOVE_MEMBER: "badge-error",
  };

  return classes[action] ?? "badge-outline";
};

const openLogDetail = (log) => {
  selectedLog.value = log;
  detailModalOpen.value = true;
};

const closeLogDetail = () => {
  detailModalOpen.value = false;
  selectedLog.value = null;
};

onMounted(async () => {
  await Promise.all([
    appStore.loadPlatformSettings(),
    loadAuditLogs(),
    loadCompanies(),
  ]);
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <!-- HEADER -->
      <div>
        <h1 class="text-3xl font-bold">Global Audit</h1>
      </div>

      <!-- FILTERS -->
      <div class="rounded-2xl border border-base-300 bg-base-100 p-5">
        <div class="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
          <!-- SEARCH -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> Arama </span>
            </div>

            <input
              v-model="filters.search"
              type="text"
              class="input input-bordered w-full"
              placeholder="İşlem veya varlık ara..."
              @keyup.enter="applyFilters"
            />
          </label>

          <!-- COMPANY -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> Şirket </span>
            </div>

            <select
              v-model="filters.companyId"
              class="select select-bordered w-full cursor-pointer"
            >
              <option value="">Tüm şirketler</option>

              <option
                v-for="company in companies"
                :key="company.id"
                :value="company.id"
              >
                {{ company.name }}
              </option>
            </select>
          </label>

          <!-- ACTION -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> İşlem </span>
            </div>

            <input
              v-model="filters.action"
              type="text"
              class="input input-bordered w-full"
              placeholder="Örn: UPDATE"
              @keyup.enter="applyFilters"
            />
          </label>

          <!-- ENTITY -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> Varlık </span>
            </div>

            <input
              v-model="filters.entity"
              type="text"
              class="input input-bordered w-full"
              placeholder="Örn: USER"
              @keyup.enter="applyFilters"
            />
          </label>

          <!-- START -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> Başlangıç Tarihi </span>
            </div>

            <input
              v-model="filters.createdFrom"
              type="date"
              class="input input-bordered w-full"
            />
          </label>

          <!-- END -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> Bitiş Tarihi </span>
            </div>

            <input
              v-model="filters.createdTo"
              type="date"
              class="input input-bordered w-full"
            />
          </label>

          <!-- SORT -->
          <label class="form-control">
            <div class="label py-1">
              <span class="label-text font-medium"> Sıralama </span>
            </div>

            <select
              v-model="filters.sortOrder"
              class="select select-bordered w-full cursor-pointer"
              @change="applyFilters"
            >
            
              <option value="desc">En yeni</option>

              <option value="asc">En eski</option>
            </select>
          </label>

          <!-- BUTTONS -->
          <div class="flex items-end justify-end gap-2">
            <button
              type="button"
              class="btn btn-ghost"
              :disabled="loading"
              @click="clearFilters"
            >
              Temizle
            </button>

            <button
              type="button"
              class="btn btn-primary min-w-24"
              :disabled="loading"
              @click="applyFilters"
            >
              <span v-if="loading" class="loading loading-spinner loading-sm" />

              Filtrele
            </button>
          </div>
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
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr class="text-sm">
                <th>Tarih</th>
                <th>Şirket</th>
                <th>Çalışan</th>
                <th>İşlem</th>
                <th>Varlık</th>
                <th>Varlık ID</th>
                <th class="text-left">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="log in logs" :key="log.id" class="text-sm">
                <!-- DATE -->
                <td class="whitespace-nowrap font-medium">
                  {{ formatDate(log.created_at) }}
                </td>

                <!-- COMPANY -->
                <td>
                  <div class="font-semibold">
                    {{ log.company?.name || "—" }}
                  </div>
                </td>

                <!-- USER -->
                <td>
                  <div class="font-semibold">
                    {{ log.profile?.full_name || "Sistem" }}
                  </div>

                  <div
                    v-if="log.profile?.email"
                    class="mt-1 text-xs text-base-content/50"
                  >
                    {{ log.profile.email }}
                  </div>
                </td>

                <!-- ACTION -->
                <td>
                  <span
                    :class="[
                      'badge badge-sm whitespace-nowrap',
                      actionClass(log.action),
                    ]"
                  >
                    {{ log.action }}
                  </span>
                </td>

                <!-- ENTITY -->
                <td class="font-medium">
                  {{ log.entity }}
                </td>

                <!-- ENTITY ID -->
                <td>
                  <span class="font-mono text-xs text-base-content/70">
                    {{ log.entity_id || "—" }}
                  </span>
                </td>
                <td class="text-left">
                  <button
                    type="button"
                    class="btn btn-sm btn-ghost"
                    @click="openLogDetail(log)"
                  >
                    Detay
                  </button>
                </td>
              </tr>

              <tr v-if="logs.length === 0">
                <td colspan="7" class="py-16 text-center">
                  <div class="text-base font-semibold">
                    Audit kaydı bulunamadı
                  </div>

                  <div class="mt-2 text-sm text-base-content/50">
                    Filtrelere uygun herhangi bir hareket bulunmuyor.
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- PAGINATION -->
        <div
          class="flex flex-col gap-4 border-t border-base-300 px-5 py-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <!-- TOTAL -->
          <div class="text-sm text-base-content/60">
            Toplam
            <span class="font-semibold text-base-content">
              {{ pagination.total }}
            </span>
            kayıt
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <!-- PREVIOUS -->
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              :disabled="!pagination.hasPreviousPage"
              @click="previousPage"
            >
              ‹ Önceki
            </button>

            <!-- PAGES -->
            <div class="flex items-center gap-1">
              <button
                v-for="page in visiblePages"
                :key="page"
                type="button"
                :class="[
                  'btn btn-sm min-w-9',
                  page === pagination.page ? 'btn-primary' : 'btn-ghost',
                ]"
                @click="goToPage(page)"
              >
                {{ page }}
              </button>
            </div>

            <!-- NEXT -->
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              :disabled="!pagination.hasNextPage"
              @click="nextPage"
            >
              Sonraki ›
            </button>

            <!-- PAGE SIZE -->
            <div class="ml-2 flex items-center gap-2">
              <span class="whitespace-nowrap text-sm text-base-content/60">
                Sayfa başına
              </span>

              <select
                v-model.number="pagination.limit"
                class="select select-bordered select-sm w-20 cursor-pointer"
                @change="changeLimit"
              >
                <option :value="10">10</option>
                <option :value="20">20</option>
                <option :value="50">50</option>
                <option :value="100">100</option>
              </select>
            </div>
          </div>
        </div>
      </div>
      <!-- AUDIT DETAIL MODAL -->
      <div
        v-if="detailModalOpen && selectedLog"
        class="modal modal-open backdrop-blur-[10px]"
      >
        <div class="modal-box w-11/12 max-w-4xl">
          <!-- HEADER -->
          <div class="flex items-start justify-between gap-4">
            <div>
              <h3 class="text-xl font-bold">Audit Detayı</h3>

              <p class="mt-1 text-sm text-base-content/50">
                {{ formatDate(selectedLog.created_at) }}
              </p>
            </div>

            <button
              type="button"
              class="btn btn-sm btn-circle btn-ghost"
              @click="closeLogDetail"
            >
              ✕
            </button>
          </div>

          <div class="divider"></div>

          <!-- GENERAL INFO -->
          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <div class="text-xs text-base-content/50">Şirket</div>

              <div class="mt-1 font-semibold">
                {{ selectedLog.company?.name || "—" }}
              </div>
            </div>

            <div>
              <div class="text-xs text-base-content/50">Çalışan</div>

              <div class="mt-1 font-semibold">
                {{ selectedLog.profile?.full_name || "Sistem" }}
              </div>

              <div
                v-if="selectedLog.profile?.email"
                class="text-xs text-base-content/50"
              >
                {{ selectedLog.profile.email }}
              </div>
            </div>

            <div>
              <div class="text-xs text-base-content/50">İşlem</div>

              <div class="mt-1">
                <span :class="['badge', actionClass(selectedLog.action)]">
                  {{ selectedLog.action }}
                </span>
              </div>
            </div>

            <div>
              <div class="text-xs text-base-content/50">Varlık</div>

              <div class="mt-1 font-semibold">
                {{ selectedLog.entity || "—" }}
              </div>
            </div>

            <div class="md:col-span-2">
              <div class="text-xs text-base-content/50">Varlık ID</div>

              <div class="mt-1 break-all font-mono text-sm">
                {{ selectedLog.entity_id || "—" }}
              </div>
            </div>

            <div>
              <div class="text-xs text-base-content/50">IP Adresi</div>

              <div class="mt-1 font-mono text-sm">
                {{ selectedLog.ip_address || "—" }}
              </div>
            </div>

            <div>
              <div class="text-xs text-base-content/50">Rol</div>

              <div class="mt-1 font-semibold">
                {{ selectedLog.profile?.role?.name || "—" }}
              </div>
            </div>
          </div>

          <div class="divider"></div>

          <!-- OLD / NEW VALUES -->
          <div class="grid gap-4 lg:grid-cols-2">
            <div>
              <div class="mb-2 font-semibold">Eski Değerler</div>

              <pre
                class="max-h-64 overflow-auto rounded-xl bg-base-200 p-4 text-xs"
                >{{
                  JSON.stringify(selectedLog.old_values, null, 2) || "—"
                }}</pre
              >
            </div>

            <div>
              <div class="mb-2 font-semibold">Yeni Değerler</div>

              <pre
                class="max-h-64 overflow-auto rounded-xl bg-base-200 p-4 text-xs"
                >{{
                  JSON.stringify(selectedLog.new_values, null, 2) || "—"
                }}</pre
              >
            </div>
          </div>

          <!-- METADATA -->
          <div class="mt-5">
            <div class="mb-2 font-semibold">Metadata</div>

            <pre
              class="max-h-64 overflow-auto rounded-xl bg-base-200 p-4 text-xs"
              >{{ JSON.stringify(selectedLog.metadata, null, 2) || "—" }}</pre
            >
          </div>

          <!-- USER AGENT -->
          <div class="mt-5">
            <div class="mb-2 font-semibold">User Agent</div>

            <div class="break-all rounded-xl bg-base-200 p-4 text-xs">
              {{ selectedLog.user_agent || "—" }}
            </div>
          </div>

          <div class="modal-action">
            <button type="button" class="btn" @click="closeLogDetail">
              Kapat
            </button>
          </div>
        </div>

        <!-- BACKDROP -->
        <div class="modal-backdrop" @click="closeLogDetail"></div>
      </div>
    </section>
  </div>
</template>
