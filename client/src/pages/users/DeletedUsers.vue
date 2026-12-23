<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import userService from "../../services/user.service.js";

const toast = useToast();

const users = ref([]);
const loading = ref(false);
const restoring = ref(false);
const errorMessage = ref("");

const search = ref("");

const restoreModal = ref(false);
const selectedUser = ref(null);

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

let searchTimer = null;

const roleLabels = {
  OWNER: "Patron",
  ADMIN: "Yönetici",
  MANAGER: "Takım Lideri",
  EMPLOYEE: "Çalışan",
  VIEWER: "Görüntüleyici",
};

const fetchDeletedUsers = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await userService.getDeleted({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: search.value,
    });

    users.value = response.data.users;
    pagination.value = response.data.pagination;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      "Silinen Çalışanlar alınırken bir hata oluştu.";
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    pagination.value.page = 1;
    fetchDeletedUsers();
  }, 400);
};

const clearSearch = () => {
  search.value = "";
  pagination.value.page = 1;
  fetchDeletedUsers();
};

const openRestoreModal = (user) => {
  selectedUser.value = user;
  restoreModal.value = true;
};

const closeRestoreModal = () => {
  if (restoring.value) {
    return;
  }

  restoreModal.value = false;
  selectedUser.value = null;
};

const confirmRestore = async () => {
  if (!selectedUser.value || restoring.value) {
    return;
  }

  restoring.value = true;

  try {
    await userService.restore(selectedUser.value.id);

    toast.success("Çalışan başarıyla geri yüklendi.");

    restoreModal.value = false;
    selectedUser.value = null;

    if (users.value.length === 1 && pagination.value.page > 1) {
      pagination.value.page -= 1;
    }

    await fetchDeletedUsers();
  } catch (error) {
    const message =
      error.response?.data?.message || "Çalışan geri yüklenemedi.";

    toast.error(message);
  } finally {
    restoring.value = false;
  }
};

const goToPreviousPage = () => {
  if (!pagination.value.hasPreviousPage) {
    return;
  }

  pagination.value.page -= 1;
  fetchDeletedUsers();
};

const goToNextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  fetchDeletedUsers();
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString("tr-TR");
};

onMounted(() => {
  fetchDeletedUsers();
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header
        class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 class="text-3xl font-bold">Silinen Çalışanlar</h1>

          <p class="mt-2 text-sm text-base-content/60">
            Silinen çalışanları görüntüleyin ve geri yükleyin.
          </p>
        </div>
      </header>

      <div class="flex flex-col gap-3 sm:flex-row">
        <input
          v-model="search"
          type="text"
          placeholder="Ad veya e-posta ara..."
          class="input input-bordered w-full bg-base-100 text-base-content"
          @input="handleSearch"
        />

        <button
          type="button"
          class="btn btn-ghost whitespace-nowrap"
          :disabled="!search"
          @click="clearSearch"
        >
          Temizle
        </button>
      </div>

      <div
        v-if="loading"
        class="rounded-xl border border-base-300 bg-base-100 p-6"
      >
        Silinen çalışanlar yükleniyor...
      </div>

      <div v-else-if="errorMessage" class="alert alert-error">
        {{ errorMessage }}
      </div>

      <div
        v-else
        class="overflow-x-auto rounded-xl border border-base-300 bg-base-100"
      >
        <table class="table">
          <thead>
            <tr>
              <th>Ad Soyad</th>
              <th>E-posta</th>
              <th>Rol</th>
              <th>Silinme Tarihi</th>
              <th class="text-center">İşlemler</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>
                {{ user.full_name || "İsimsiz Çalışan" }}
              </td>

              <td>
                {{ user.email || "-" }}
              </td>

              <td>
                {{ roleLabels[user.role?.code] || "-" }}
              </td>

              <td>
                {{ formatDate(user.deleted_at) }}
              </td>

              <td>
                <div class="flex justify-center">
                  <button
                    type="button"
                    class="restore-button"
                    @click="openRestoreModal(user)"
                  >
                    Geri Yükle
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="users.length === 0">
              <td colspan="5" class="py-10 text-center text-base-content/60">
                Silinen çalışan bulunamadı.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        v-if="pagination.total > 0"
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-sm text-base-content/60">
          Toplam {{ pagination.total }} silinen çalışan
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

      <div
        v-if="restoreModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        @click.self="closeRestoreModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-user-title"
          class="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-8 text-center shadow-2xl"
        >
          <div
            class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-8 w-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M4.5 12a7.5 7.5 0 111.66 4.71M4.5 12V7.5m0 4.5H9"
              />
            </svg>
          </div>

          <h3 id="restore-user-title" class="mt-6 text-xl font-bold">
            Çalışan geri yüklensin mi?
          </h3>

          <p class="mt-3 text-base-content/60">
            <strong class="text-base-content">
              {{ selectedUser?.full_name || "Bu çalışan" }}
            </strong>

            tekrar aktif hale getirilecek.
          </p>

          <div class="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              class="btn btn-outline"
              :disabled="restoring"
              @click="closeRestoreModal"
            >
              Vazgeç
            </button>

            <button
              type="button"
              class="btn btn-success"
              :disabled="restoring"
              @click="confirmRestore"
            >
              <span
                v-if="restoring"
                class="loading loading-spinner loading-sm"
              />

              {{ restoring ? "Yükleniyor..." : "Geri Yükle" }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.restore-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgb(34 197 94 / 45%);
  border-radius: 0.5rem;
  background-color: rgb(34 197 94 / 10%);
  color: rgb(22 163 74);
  padding: 0.35rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background-color 160ms ease,
    border-color 160ms ease,
    color 160ms ease,
    transform 160ms ease,
    box-shadow 160ms ease;
}

.restore-button:hover {
  border-color: rgb(22 163 74 / 75%);
  background-color: rgb(34 197 94 / 18%);
  color: rgb(21 128 61);
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgb(34 197 94 / 12%);
}

[data-theme="dark"] .restore-button,
.dark .restore-button {
  border-color: rgb(74 222 128 / 30%);
  background-color: rgb(74 222 128 / 8%);
  color: rgb(134 239 172);
}

[data-theme="dark"] .restore-button:hover,
.dark .restore-button:hover {
  border-color: rgb(74 222 128 / 65%);
  background-color: rgb(74 222 128 / 16%);
  color: rgb(187 247 208);
}
</style>
