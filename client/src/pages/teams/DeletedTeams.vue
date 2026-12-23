<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import teamService from "@/services/team.service";

const toast = useToast();

const teams = ref([]);
const loading = ref(false);
const errorMessage = ref("");

const search = ref("");

const restoreModal = ref(false);
const restoring = ref(false);
const selectedTeam = ref(null);

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

let searchTimer = null;

const fetchDeletedTeams = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await teamService.getDeleted({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: search.value,
    });

    teams.value = response.data.teams;
    pagination.value = response.data.pagination;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      "Silinen takımlar alınırken bir hata oluştu.";
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    pagination.value.page = 1;
    fetchDeletedTeams();
  }, 400);
};

const clearSearch = () => {
  search.value = "";
  pagination.value.page = 1;
  fetchDeletedTeams();
};

const openRestoreModal = (team) => {
  selectedTeam.value = team;
  restoreModal.value = true;
};

const resetRestoreModal = () => {
  restoreModal.value = false;
  selectedTeam.value = null;
};

const closeRestoreModal = () => {
  if (restoring.value) {
    return;
  }

  resetRestoreModal();
};

const confirmRestore = async () => {
  if (!selectedTeam.value || restoring.value) {
    return;
  }

  restoring.value = true;

  try {
    await teamService.restore(selectedTeam.value.id);

    toast.success("Takım başarıyla geri yüklendi.");

    resetRestoreModal();

    if (teams.value.length === 1 && pagination.value.page > 1) {
      pagination.value.page -= 1;
    }

    await fetchDeletedTeams();
  } catch (error) {
    const message = error.response?.data?.message || "Takım geri yüklenemedi.";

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
  fetchDeletedTeams();
};

const goToNextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  fetchDeletedTeams();
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString("tr-TR");
};

onMounted(() => {
  fetchDeletedTeams();
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header
        class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 class="text-3xl font-bold">Silinen Takımlar</h1>

          <p class="mt-2 text-sm text-base-content/60">
            Silinen takımları görüntüleyin ve geri yükleyin.
          </p>
        </div>

        <RouterLink to="/teams" class="btn btn-outline whitespace-nowrap">
          Takımlara Dön
        </RouterLink>
      </header>

      <div class="flex flex-col gap-3 sm:flex-row">
        <input
          v-model="search"
          type="text"
          placeholder="Takım adı veya açıklama ara..."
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
        Silinen takımlar yükleniyor...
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
              <th>Takım Adı</th>
              <th>Açıklama</th>
              <th>Silinme Tarihi</th>
              <th>Güncellenme Tarihi</th>
              <th class="text-center">İşlemler</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="team in teams" :key="team.id">
              <td class="font-medium">
                {{ team.name || "İsimsiz Takım" }}
              </td>

              <td>
                <span
                  class="block max-w-md truncate text-base-content/70"
                  :title="team.description || ''"
                >
                  {{ team.description || "-" }}
                </span>
              </td>

              <td>
                {{ formatDate(team.deleted_at) }}
              </td>

              <td>
                {{ formatDate(team.updated_at) }}
              </td>

              <td>
                <div class="flex justify-center">
                  <button
                    type="button"
                    class="restore-button"
                    @click="openRestoreModal(team)"
                  >
                    Geri Yükle
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="teams.length === 0">
              <td colspan="5" class="py-10 text-center text-base-content/60">
                Silinen takım bulunamadı.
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
          Toplam {{ pagination.total }} silinen takım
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
          aria-labelledby="restore-team-title"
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

          <h3 id="restore-team-title" class="mt-6 text-xl font-bold">
            Takım geri yüklensin mi?
          </h3>

          <p class="mt-3 text-base-content/60">
            <strong class="text-base-content">
              {{ selectedTeam?.name || "Bu takım" }}
            </strong>

            tekrar kullanılabilir hale getirilecek.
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
