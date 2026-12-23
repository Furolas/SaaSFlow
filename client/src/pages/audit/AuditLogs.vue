<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import auditService from "@/services/audit.service";

const toast = useToast();

const loading = ref(true);
const logs = ref([]);

const search = ref("");
const actionFilter = ref("");
const entityFilter = ref("");
const createdFrom = ref("");
const createdTo = ref("");

const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

let searchTimer = null;

const fetchLogs = async () => {
  loading.value = true;

  try {
    const response = await auditService.getAll({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: search.value,
      action: actionFilter.value,
      entity: entityFilter.value,
      createdFrom: createdFrom.value,
      createdTo: createdTo.value,
      sortOrder: "desc",
    });

    logs.value = response.data.logs;
    pagination.value = response.data.pagination;
  } catch (error) {
    toast.error(error.response?.data?.message || "Audit kayıtları alınamadı.");
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    pagination.value.page = 1;
    fetchLogs();
  }, 400);
};

const handleFilterChange = () => {
  pagination.value.page = 1;
  fetchLogs();
};

const clearFilters = () => {
  search.value = "";
  actionFilter.value = "";
  entityFilter.value = "";
  createdFrom.value = "";
  createdTo.value = "";
  pagination.value.page = 1;

  fetchLogs();
};

const goToPreviousPage = () => {
  if (!pagination.value.hasPreviousPage || loading.value) {
    return;
  }

  pagination.value.page -= 1;
  fetchLogs();
};

const goToNextPage = () => {
  if (!pagination.value.hasNextPage || loading.value) {
    return;
  }

  pagination.value.page += 1;
  fetchLogs();
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString("tr-TR");
};

const formatIpAddress = (ipAddress) => {
  if (!ipAddress) {
    return "-";
  }

  if (
    ipAddress === "::1" ||
    ipAddress === "127.0.0.1" ||
    ipAddress === "::ffff:127.0.0.1"
  ) {
    return "Localhost";
  }

  return ipAddress.replace("::ffff:", "");
};

const formatAction = (action) => {
  const labels = {
    CREATE: "Oluşturma",
    UPDATE: "Güncelleme",
    DELETE: "Silme",
    RESTORE: "Geri Yükleme",
    ADD_MEMBER: "Üye Ekleme",
    REMOVE_MEMBER: "Üye Çıkarma",
    STATUS_UPDATE: "Durum Güncelleme",
    BLOCK: "Engelleme",
    UNBLOCK: "Engel Kaldırma",
    LOGIN: "Giriş",
    LOGOUT: "Çıkış",
  };

  return labels[action] || action || "-";
};

const formatEntity = (entity) => {
  const labels = {
    TEAM: "Takım",
    USER: "Çalışan",
    CUSTOMER: "Müşteri",
    COMPANY: "Firma",
    LEAD: "Lead",
    SUBSCRIPTION: "Abonelik",
    ROLE: "Rol",
    PERMISSION: "Yetki",
  };

  return labels[entity] || entity || "-";
};

const getActionBadgeClass = (action) => {
  const classes = {
    CREATE: "badge-success",
    UPDATE: "badge-info",
    DELETE: "badge-error",
    RESTORE: "badge-success",
    ADD_MEMBER: "badge-primary",
    REMOVE_MEMBER: "badge-warning",
    STATUS_UPDATE: "badge-warning",
    BLOCK: "badge-error",
    UNBLOCK: "badge-success",
    LOGIN: "badge-success",
    LOGOUT: "badge-ghost",
  };

  return classes[action] || "badge-ghost";
};

const getDescription = (log) => {
  return log.metadata?.message || "-";
};

onMounted(() => {
  fetchLogs();
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">Denetim Kayıtları</h1>
      </header>

      <div class="space-y-3">
        <div
          class="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(260px,1fr)_180px_180px_170px_170px_auto]"
        >
          <input
            v-model="search"
            type="text"
            placeholder="İşlem veya modül ara..."
            class="input input-bordered w-full bg-base-100 text-base-content"
            @input="handleSearch"
          />

          <select
            v-model="actionFilter"
            class="select select-bordered w-full cursor-pointer bg-base-100 text-base-content"
            @change="handleFilterChange"
          >
            <option value="">Tüm İşlemler</option>
            <option value="CREATE">Oluşturma</option>
            <option value="UPDATE">Güncelleme</option>
            <option value="DELETE">Silme</option>
            <option value="RESTORE">Geri Yükleme</option>
            <option value="ADD_MEMBER">Üye Ekleme</option>
            <option value="REMOVE_MEMBER">Üye Çıkarma</option>
            <option value="STATUS_UPDATE">Durum Güncelleme</option>
            <option value="BLOCK">Engelleme</option>
            <option value="UNBLOCK">Engel Kaldırma</option>
            <option value="LOGIN">Giriş</option>
            <option value="LOGOUT">Çıkış</option>
          </select>

          <select
            v-model="entityFilter"
            class="select select-bordered w-full cursor-pointer bg-base-100 text-base-content"
            @change="handleFilterChange"
          >
            <option value="">Tüm Modüller</option>
            <option value="TEAM">Takımlar</option>
            <option value="USER">Çalışanlar</option>
            <option value="CUSTOMER">Müşteriler</option>
            <option value="COMPANY">Firmalar</option>
            <option value="LEAD">Leadler</option>
            <option value="SUBSCRIPTION">Abonelik</option>
            <option value="ROLE">Roller</option>
            <option value="PERMISSION">Yetkiler</option>
          </select>

          <input
            v-model="createdFrom"
            type="date"
            class="input input-bordered w-full bg-base-100 text-base-content"
            title="Başlangıç tarihi"
            @change="handleFilterChange"
          />

          <input
            v-model="createdTo"
            type="date"
            class="input input-bordered w-full bg-base-100 text-base-content"
            title="Bitiş tarihi"
            @change="handleFilterChange"
          />

          <button
            type="button"
            class="btn btn-ghost whitespace-nowrap"
            :disabled="
              !search &&
              !actionFilter &&
              !entityFilter &&
              !createdFrom &&
              !createdTo
            "
            @click="clearFilters"
          >
            Temizle
          </button>
        </div>
      </div>

      <div
        v-if="loading"
        class="rounded-2xl border border-base-300 bg-base-100 p-6"
      >
        Audit kayıtları yükleniyor...
      </div>

      <div
        v-else
        class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
      >
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Tarih</th>
                <th>Çalışan</th>
                <th>İşlem</th>
                <th>Modül</th>
                <th>Açıklama</th>
                <th>IP</th>
                <th class="text-center">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="log in logs" :key="log.id">
                <td class="whitespace-nowrap">
                  {{ formatDate(log.created_at) }}
                </td>

                <td>
                  <div class="min-w-44">
                    <p class="font-medium">
                      {{
                        log.profile?.full_name || log.profile?.email || "Sistem"
                      }}
                    </p>

                    <p
                      v-if="log.profile?.full_name && log.profile?.email"
                      class="mt-1 text-xs text-base-content/50"
                    >
                      {{ log.profile.email }}
                    </p>
                  </div>
                </td>

                <td>
                  <span
                    class="badge whitespace-nowrap"
                    :class="getActionBadgeClass(log.action)"
                  >
                    {{ formatAction(log.action) }}
                  </span>
                </td>

                <td>
                  <span class="font-medium">
                    {{ formatEntity(log.entity) }}
                  </span>
                </td>

                <td>
                  <span
                    class="block max-w-xs truncate text-base-content/70"
                    :title="getDescription(log)"
                  >
                    {{ getDescription(log) }}
                  </span>
                </td>

                <td class="whitespace-nowrap">
                  {{ formatIpAddress(log.ip_address) }}
                </td>

                <td>
                  <div class="flex justify-center">
                    <RouterLink
                      :to="`/audit/${log.id}`"
                      class="audit-action-view"
                      title="Audit kaydını görüntüle"
                    >
                      Görüntüle
                    </RouterLink>
                  </div>
                </td>
              </tr>

              <tr v-if="logs.length === 0">
                <td colspan="7" class="py-12 text-center text-base-content/60">
                  Audit kaydı bulunamadı.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        v-if="pagination.total > 0"
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-sm text-base-content/60">
          Toplam {{ pagination.total }} audit kaydı
        </p>

        <div class="flex items-center gap-3">
          <button
            type="button"
            class="btn btn-sm"
            :disabled="!pagination.hasPreviousPage || loading"
            @click="goToPreviousPage"
          >
            Önceki
          </button>

          <span class="text-sm text-base-content/70">
            Sayfa {{ pagination.page }} / {{ pagination.totalPages }}
          </span>

          <button
            type="button"
            class="btn btn-sm"
            :disabled="!pagination.hasNextPage || loading"
            @click="goToNextPage"
          >
            Sonraki
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.audit-action-view {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgb(100 116 139 / 45%);
  border-radius: 0.5rem;
  background-color: rgb(100 116 139 / 10%);
  color: rgb(71 85 105);
  padding: 0.35rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1rem;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    border-color 160ms ease,
    color 160ms ease,
    transform 160ms ease,
    box-shadow 160ms ease;
}

.audit-action-view:hover {
  border-color: rgb(71 85 105 / 75%);
  background-color: rgb(100 116 139 / 18%);
  color: rgb(30 41 59);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgb(15 23 42 / 10%);
}

[data-theme="dark"] .audit-action-view,
.dark .audit-action-view {
  border-color: rgb(148 163 184 / 30%);
  background-color: rgb(148 163 184 / 8%);
  color: rgb(203 213 225);
}

[data-theme="dark"] .audit-action-view:hover,
.dark .audit-action-view:hover {
  border-color: rgb(148 163 184 / 65%);
  background-color: rgb(148 163 184 / 16%);
  color: white;
}
</style>
