<script setup>
import { computed, onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import { UsersRound } from "lucide-vue-next";
import PageHeader from "@/components/ui/PageHeader.vue";
import teamService from "../../services/team.service.js";

import { useAuthStore } from "@/stores/auth";

const toast = useToast();

const authStore = useAuthStore();

const canCreateTeam = computed(() => authStore.hasPermission("teams.create"));

const canUpdateTeam = computed(() => authStore.hasPermission("teams.update"));

const canDeleteTeam = computed(() => authStore.hasPermission("teams.delete"));

const teams = ref([]);
const myTeams = ref([]);
const loading = ref(false);
const errorMessage = ref("");

const search = ref("");

const deleteModal = ref(false);
const deleting = ref(false);
const deletingTeam = ref(null);

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

let searchTimer = null;

const fetchTeams = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await teamService.getAll({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: search.value,
    });

    teams.value = response.data.teams;
    pagination.value = response.data.pagination;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Takımlar alınırken bir hata oluştu.";
  } finally {
    loading.value = false;
  }
};

const fetchMyTeams = async () => {
  try {
    const response = await teamService.getMyTeams();

    myTeams.value = response.data || [];
  } catch (error) {
    const message =
      error.response?.data?.message ||
      "Kullanıcının takımları alınırken bir hata oluştu.";

    toast.error(message);
  }
};

const isMyTeam = (teamId) => {
  return myTeams.value.some((team) => team.id === teamId);
};

const handleSearch = () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    pagination.value.page = 1;
    fetchTeams();
  }, 400);
};

const clearFilters = () => {
  search.value = "";
  pagination.value.page = 1;
  fetchTeams();
};

const goToPreviousPage = () => {
  if (!pagination.value.hasPreviousPage) {
    return;
  }

  pagination.value.page -= 1;
  fetchTeams();
};

const goToNextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  fetchTeams();
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString("tr-TR");
};

const openDeleteModal = (team) => {
  deletingTeam.value = team;
  deleteModal.value = true;
};

const resetDeleteModal = () => {
  deleteModal.value = false;
  deletingTeam.value = null;
};

const closeDeleteModal = () => {
  if (deleting.value) {
    return;
  }

  resetDeleteModal();
};

const confirmDelete = async () => {
  if (!deletingTeam.value || deleting.value) {
    return;
  }

  deleting.value = true;

  try {
    await teamService.remove(deletingTeam.value.id);

    toast.success("Takım başarıyla silindi.");

    resetDeleteModal();

    if (teams.value.length === 1 && pagination.value.page > 1) {
      pagination.value.page -= 1;
    }

    await fetchTeams();
  } catch (error) {
    const message = error.response?.data?.message || "Takım silinemedi.";

    toast.error(message);
  } finally {
    deleting.value = false;
  }
};

onMounted(async () => {
  await Promise.all([fetchTeams(), fetchMyTeams()]);
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <PageHeader title="Takımlar" :icon="UsersRound" />

      <div
        class="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(300px,1fr)_auto_auto_auto]"
      >
        <input
          v-model="search"
          type="text"
          placeholder="Takım adı veya açıklama ara..."
          class="input input-bordered w-full bg-base-100 text-base-content"
          @input="handleSearch"
        />

        <button
          type="button"
          class="btn btn-outline whitespace-nowrap border-base-content/25 bg-base-100 text-base-content hover:border-base-content/40 hover:bg-base-200"
          :disabled="!search"
          @click="clearFilters"
        >
          Temizle
        </button>

        <RouterLink
          v-if="canUpdateTeam || canDeleteTeam"
          to="/teams/deleted"
          class="btn btn-outline whitespace-nowrap"
        >
          Silinenler
        </RouterLink>

        <RouterLink
          v-if="canCreateTeam"
          to="/teams/create"
          class="btn btn-primary whitespace-nowrap"
        >
          + Yeni Takım
        </RouterLink>
      </div>

      <div
        v-if="loading"
        class="rounded-xl border border-base-300 bg-base-100 p-6"
      >
        Takımlar yükleniyor...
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
              <th>Oluşturulma Tarihi</th>
              <th>Güncellenme Tarihi</th>
              <th class="text-center">İşlemler</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="team in teams" :key="team.id">
              <td class="font-medium">
                <div class="flex items-center gap-2">
                  <span>
                    {{ team.name }}
                  </span>

                  <span
                    v-if="isMyTeam(team.id)"
                    class="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"
                  >
                    Takımım
                  </span>
                </div>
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
                {{ formatDate(team.created_at) }}
              </td>

              <td>
                {{ formatDate(team.updated_at) }}
              </td>

              <td>
                <div class="flex items-center justify-center gap-1.5">
                  <RouterLink
                    :to="`/teams/${team.id}`"
                    class="team-action-button team-action-view"
                    title="Takım detayını görüntüle"
                  >
                    Görüntüle
                  </RouterLink>

                  <RouterLink
                    v-if="canUpdateTeam"
                    :to="`/teams/edit/${team.id}`"
                    class="team-action-button team-action-edit"
                    title="Takımı düzenle"
                  >
                    Düzenle
                  </RouterLink>

                  <button
                    v-if="canDeleteTeam"
                    type="button"
                    class="team-action-button team-action-delete"
                    title="Takımı sil"
                    @click="openDeleteModal(team)"
                  >
                    Sil
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="teams.length === 0">
              <td colspan="5" class="py-10 text-center text-base-content/60">
                Takım bulunamadı.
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
          Toplam {{ pagination.total }} takım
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
        v-if="deleteModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        @click.self="closeDeleteModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-team-title"
          class="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-8 text-center shadow-2xl"
        >
          <div
            class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-error/15 text-error"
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
                d="M12 9v3.75m0 3.75h.008v.008H12V16.5zm9-4.5a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <h3 id="delete-team-title" class="mt-6 text-xl font-bold">
            Takım silinsin mi?
          </h3>

          <p class="mt-3 text-base-content/60">
            <strong class="text-base-content">
              {{ deletingTeam?.name || "Bu takım" }}
            </strong>

            silinecek.
          </p>

          <p class="mt-1 text-base-content/60">
            Bu işlem takım üyeliklerini etkileyebilir.
          </p>

          <div class="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              class="btn btn-outline"
              :disabled="deleting"
              @click="closeDeleteModal"
            >
              Vazgeç
            </button>

            <button
              type="button"
              class="btn btn-error"
              :disabled="deleting"
              @click="confirmDelete"
            >
              <span
                v-if="deleting"
                class="loading loading-spinner loading-sm"
              />

              {{ deleting ? "Siliniyor..." : "Sil" }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<style scoped>
.team-action-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  padding: 0.35rem 0.6rem;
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

.team-action-button:hover {
  transform: translateY(-1px);
}

.team-action-button:active {
  transform: translateY(0);
}

.team-action-button:focus-visible {
  outline: 2px solid rgb(99 102 241 / 80%);
  outline-offset: 2px;
}

.team-action-view {
  border-color: rgb(100 116 139 / 45%);
  background-color: rgb(100 116 139 / 10%);
  color: rgb(71 85 105);
}

.team-action-view:hover {
  border-color: rgb(71 85 105 / 75%);
  background-color: rgb(100 116 139 / 18%);
  color: rgb(30 41 59);
  box-shadow: 0 6px 16px rgb(15 23 42 / 10%);
}

.team-action-edit {
  border-color: rgb(14 165 233 / 45%);
  background-color: rgb(14 165 233 / 10%);
  color: rgb(2 132 199);
}

.team-action-edit:hover {
  border-color: rgb(2 132 199 / 75%);
  background-color: rgb(14 165 233 / 18%);
  color: rgb(3 105 161);
  box-shadow: 0 6px 16px rgb(14 165 233 / 12%);
}

.team-action-delete {
  border-color: rgb(220 38 38 / 40%);
  background-color: rgb(239 68 68 / 10%);
  color: rgb(220 38 38);
}

.team-action-delete:hover {
  border-color: rgb(185 28 28 / 75%);
  background-color: rgb(239 68 68 / 18%);
  color: rgb(185 28 28);
  box-shadow: 0 6px 16px rgb(239 68 68 / 12%);
}

[data-theme="dark"] .team-action-view,
.dark .team-action-view {
  border-color: rgb(148 163 184 / 30%);
  background-color: rgb(148 163 184 / 8%);
  color: rgb(203 213 225);
}

[data-theme="dark"] .team-action-view:hover,
.dark .team-action-view:hover {
  border-color: rgb(148 163 184 / 65%);
  background-color: rgb(148 163 184 / 16%);
  color: white;
}

[data-theme="dark"] .team-action-edit,
.dark .team-action-edit {
  border-color: rgb(56 189 248 / 30%);
  background-color: rgb(56 189 248 / 8%);
  color: rgb(125 211 252);
}

[data-theme="dark"] .team-action-edit:hover,
.dark .team-action-edit:hover {
  border-color: rgb(56 189 248 / 68%);
  background-color: rgb(56 189 248 / 16%);
  color: rgb(186 230 253);
}

[data-theme="dark"] .team-action-delete,
.dark .team-action-delete {
  border-color: rgb(248 113 113 / 30%);
  background-color: rgb(248 113 113 / 8%);
  color: rgb(252 165 165);
}

[data-theme="dark"] .team-action-delete:hover,
.dark .team-action-delete:hover {
  border-color: rgb(248 113 113 / 68%);
  background-color: rgb(248 113 113 / 16%);
  color: rgb(254 202 202);
}
</style>
