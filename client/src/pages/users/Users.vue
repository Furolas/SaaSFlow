<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "vue-toastification";

import userService from "../../services/user.service.js";
import invitationService from "@/services/invitation.service";

import { UsersRound } from "lucide-vue-next";
import PageHeader from "@/components/ui/PageHeader.vue";

const toast = useToast();

const users = ref([]);
const loading = ref(false);
const errorMessage = ref("");

const search = ref("");
const statusFilter = ref("");
const roleFilter = ref("");

const deleteModal = ref(false);
const deleting = ref(false);
const deletingUser = ref(null);

const confirmModal = ref(false);
const selectedUser = ref(null);
const pendingStatus = ref("");
const statusUpdating = ref(false);

const inviteModal = ref(false);

const inviteEmail = ref("");
const inviteRoleCode = ref("EMPLOYEE");

const inviting = ref(false);
const inviteResult = ref(null);
const inviteError = ref("");

const createInvitation = async () => {
  inviteError.value = "";
  inviteResult.value = null;

  const email = inviteEmail.value.trim();

  if (!email) {
    inviteError.value = "E-posta adresi zorunludur.";
    return;
  }

  try {
    inviting.value = true;

    const response = await invitationService.createInvitation({
      email,
      role_code: inviteRoleCode.value,
    });

    inviteResult.value = response.data;
  } catch (error) {
    console.error(error);

    inviteError.value =
      error.response?.data?.message || "Davet oluşturulurken bir hata oluştu.";
  } finally {
    inviting.value = false;
  }
};

const closeInviteModal = () => {
  inviteModal.value = false;

  inviteEmail.value = "";
  inviteRoleCode.value = "EMPLOYEE";
  inviteResult.value = null;
  inviteError.value = "";
  copied.value = false;
};

const roleLabels = {
  OWNER: "Patron",
  ADMIN: "Yönetici",
  MANAGER: "Takım Lideri",
  EMPLOYEE: "Çalışan",
  VIEWER: "Görüntüleyici",
};

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

let searchTimer = null;

const fetchUsers = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await userService.getAll({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: search.value,
      status: statusFilter.value,
      role: roleFilter.value,
    });

    users.value = response.data.users;
    pagination.value = response.data.pagination;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Çalışanlar alınırken bir hata oluştu.";
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    pagination.value.page = 1;
    fetchUsers();
  }, 400);
};

const handleFilterChange = () => {
  pagination.value.page = 1;
  fetchUsers();
};

const clearFilters = () => {
  search.value = "";
  statusFilter.value = "";
  roleFilter.value = "";
  pagination.value.page = 1;

  fetchUsers();
};

const goToPreviousPage = () => {
  if (!pagination.value.hasPreviousPage) {
    return;
  }

  pagination.value.page -= 1;
  fetchUsers();
};

const goToNextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  fetchUsers();
};

const copied = ref(false);

const copyInviteLink = async () => {
  const link = inviteResult.value?.invite_url;

  if (!link) return;

  try {
    await navigator.clipboard.writeText(link);

    copied.value = true;

    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (error) {
    console.error("Kopyalama hatası:", error);

    inviteError.value = "Davet bağlantısı kopyalanamadı.";
  }
};

const formatStatus = (status) => {
  const labels = {
    active: "Aktif",
    inactive: "Pasif",
    blocked: "Engelli",
  };

  return labels[status] || status;
};

const formatDate = (date) => {
  if (!date) {
    return "Henüz giriş yapmadı";
  }

  return new Date(date).toLocaleString("tr-TR");
};

const changeUserStatus = (user) => {
  selectedUser.value = user;

  pendingStatus.value = user.status === "active" ? "inactive" : "active";

  confirmModal.value = true;
};

const changeUserBlockedStatus = (user) => {
  selectedUser.value = user;

  pendingStatus.value = user.status === "blocked" ? "active" : "blocked";

  confirmModal.value = true;
};

const resetStatusModal = () => {
  confirmModal.value = false;
  selectedUser.value = null;
  pendingStatus.value = "";
};

const closeStatusModal = () => {
  if (statusUpdating.value) {
    return;
  }

  resetStatusModal();
};

const confirmStatusChange = async () => {
  if (!selectedUser.value || !pendingStatus.value || statusUpdating.value) {
    return;
  }

  const targetUserId = selectedUser.value.id;
  const nextStatus = pendingStatus.value;

  statusUpdating.value = true;

  try {
    await userService.updateStatus(targetUserId, nextStatus);

    const statusMessages = {
      active: "Çalışan aktif hale getirildi.",
      inactive: "Çalışan pasif hale getirildi.",
      blocked: "Çalışan engellendi.",
    };

    toast.success(statusMessages[nextStatus] || "Çalışan durumu güncellendi.");

    resetStatusModal();
    await fetchUsers();
  } catch (error) {
    const message =
      error.response?.data?.message || "Çalışan durumu değiştirilemedi.";

    toast.error(message);
  } finally {
    statusUpdating.value = false;
  }
};

const openDeleteModal = (user) => {
  deletingUser.value = user;
  deleteModal.value = true;
};

const resetDeleteModal = () => {
  deleteModal.value = false;
  deletingUser.value = null;
};

const closeDeleteModal = () => {
  if (deleting.value) return;

  deleteModal.value = false;
  deletingUser.value = null;
};

const confirmDelete = async () => {
  if (!deletingUser.value || deleting.value) {
    return;
  }

  deleting.value = true;

  try {
    await userService.remove(deletingUser.value.id);

    toast.success("Çalışan başarıyla silindi.");

    resetDeleteModal();

    if (users.value.length === 1 && pagination.value.page > 1) {
      pagination.value.page -= 1;
    }

    await fetchUsers();
  } catch (error) {
    const message = error.response?.data?.message || "Çalışan silinemedi.";

    toast.error(message);
  } finally {
    deleting.value = false;
  }
};

onMounted(() => {
  fetchUsers();
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <PageHeader title="Çalışanlar" :icon="UsersRound" />

      <!-- Filtreler -->
      <div class="space-y-3">
        <div
          class="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(300px,1fr)_176px_192px_auto_auto_auto]"
        >
          <input
            v-model="search"
            type="text"
            placeholder="Ad veya e-posta ara..."
            class="input input-bordered w-full bg-base-100 text-base-content"
            @input="handleSearch"
          />

          <select
            v-model="statusFilter"
            class="select select-bordered w-full cursor-pointer bg-base-100 text-base-content"
            @change="handleFilterChange"
          >
            <option value="">Tüm Durumlar</option>
            <option value="active">Aktif</option>
            <option value="inactive">Pasif</option>
            <option value="blocked">Engelli</option>
          </select>

          <select
            v-model="roleFilter"
            class="select select-bordered w-full cursor-pointer bg-base-100 text-base-content"
            @change="handleFilterChange"
          >
            <option value="">Tüm Roller</option>
            <option value="OWNER">Patron</option>
            <option value="ADMIN">Yönetici</option>
            <option value="MANAGER">Takım Lideri</option>
            <option value="EMPLOYEE">Çalışan</option>
            <option value="VIEWER">Görüntüleyici</option>
          </select>

          <button
            type="button"
            class="btn btn-ghost whitespace-nowrap"
            :disabled="!search && !statusFilter && !roleFilter"
            @click="clearFilters"
          >
            Temizle
          </button>

          <RouterLink
            to="/users/deleted"
            class="btn btn-outline whitespace-nowrap"
          >
            Silinenler
          </RouterLink>

          <button
            type="button"
            class="btn btn-primary whitespace-nowrap"
            @click="inviteModal = true"
          >
            + Çalışan Davet Et
          </button>
        </div>
      </div>

      <!-- Loading -->
      <div
        v-if="loading"
        class="rounded-xl border border-base-300 bg-base-100 p-6"
      >
        Çalışanlar yükleniyor...
      </div>

      <!-- Tablo -->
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
              <th>Durum</th>
              <th>Son Giriş</th>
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
                <span
                  class="badge"
                  :class="{
                    'badge-success': user.status === 'active',
                    'badge-warning': user.status === 'inactive',
                    'badge-error': user.status === 'blocked',
                  }"
                >
                  {{ formatStatus(user.status) }}
                </span>
              </td>

              <td>
                {{ formatDate(user.last_login_at) }}
              </td>

              <td>
                <div class="flex items-center justify-center gap-1.5">
                  <RouterLink
                    :to="`/users/${user.id}`"
                    class="user-action-button user-action-view"
                    title="Çalışan detayını görüntüle"
                  >
                    Görüntüle
                  </RouterLink>

                  <RouterLink
                    :to="`/users/edit/${user.id}`"
                    class="user-action-button user-action-edit"
                    title="Çalışanı düzenle"
                  >
                    Düzenle
                  </RouterLink>

                  <button
                    v-if="user.status !== 'blocked'"
                    type="button"
                    class="user-action-button user-action-status"
                    :title="
                      user.status === 'active'
                        ? 'Çalışanı pasif yap'
                        : 'Çalışanı aktif yap'
                    "
                    @click="changeUserStatus(user)"
                  >
                    {{ user.status === "active" ? "Pasif Yap" : "Aktif Yap" }}
                  </button>

                  <button
                    type="button"
                    class="user-action-button user-action-block cursor-pointer"
                    :title="
                      user.status === 'blocked'
                        ? 'Engeli kaldır'
                        : 'Çalışanı engelle'
                    "
                    @click="changeUserBlockedStatus(user)"
                  >
                    {{
                      user.status === "blocked" ? "Engeli Kaldır" : "Engelle"
                    }}
                  </button>

                  <button
                    type="button"
                    class="user-action-button user-action-delete"
                    title="Çalışanı sil"
                    @click="openDeleteModal(user)"
                  >
                    Sil
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="users.length === 0">
              <td colspan="6" class="py-10 text-center text-base-content/60">
                Çalışan bulunamadı.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="pagination.total > 0"
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-sm text-base-content/60">
          Toplam {{ pagination.total }} çalışan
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

      <!-- Durum değiştirme modalı -->
      <div
        v-if="confirmModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        @click.self="closeStatusModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-modal-title"
          class="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl"
        >
          <div class="flex items-start justify-between gap-4">
            <div>
              <h3 id="status-modal-title" class="text-xl font-bold">
                Çalışan Durumunu Güncelle
              </h3>

              <p class="mt-2 text-sm text-base-content/60">
                Bu işlem çalışanın sisteme erişimini etkiler.
              </p>
            </div>

            <button
              type="button"
              class="btn btn-ghost btn-sm btn-circle"
              :disabled="statusUpdating"
              aria-label="Modalı kapat"
              @click="closeStatusModal"
            >
              ✕
            </button>
          </div>

          <div
            class="mt-6 rounded-xl border border-base-300 bg-base-200/40 p-4"
          >
            <p class="text-sm leading-6 text-base-content/70">
              <strong class="text-base-content">
                {{ selectedUser?.full_name || "Bu çalışan" }}
              </strong>

              adlı çalışanı

              <span
                class="font-semibold"
                :class="
                  pendingStatus === 'inactive'
                    ? 'btn-warning'
                    : pendingStatus === 'blocked'
                      ? 'btn-error'
                      : 'btn-success'
                "
              >
                {{
                  pendingStatus === "inactive"
                    ? "pasif"
                    : pendingStatus === "blocked"
                      ? "engelli"
                      : "aktif"
                }}
              </span>

              hale getirmek istediğinize emin misiniz?
            </p>
          </div>

          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              class="btn btn-ghost"
              :disabled="statusUpdating"
              @click="closeStatusModal"
            >
              Vazgeç
            </button>

            <button
              type="button"
              class="btn"
              :class="
                pendingStatus === 'inactive'
                  ? 'text-warning'
                  : pendingStatus === 'blocked'
                    ? 'text-error'
                    : 'text-success'
              "
              :disabled="statusUpdating"
              @click="confirmStatusChange"
            >
              <span
                v-if="statusUpdating"
                class="loading loading-spinner loading-sm"
              />

              {{
                statusUpdating
                  ? "Güncelleniyor..."
                  : pendingStatus === "inactive"
                    ? "Pasif Hale Getir"
                    : pendingStatus === "blocked"
                      ? "Çalışanı Engelle"
                      : "Aktif Hale Getir"
              }}
            </button>
          </div>
        </div>
      </div>

      <!-- Silme modalı -->
      <div
        v-if="deleteModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        @click.self="closeDeleteModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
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

          <h3 id="delete-user-title" class="mt-6 text-xl font-bold">
            Çalışan silinsin mi?
          </h3>

          <p class="mt-3 text-base-content/60">
            <strong class="text-base-content">
              {{ deletingUser?.full_name || "Bu çalışan" }}
            </strong>

            kalıcı olarak silinecek.
          </p>

          <p class="mt-1 text-base-content/60">Bu işlem geri alınamaz.</p>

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
      <!-- Çalışan Davet Modalı -->
      <div
        v-if="inviteModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        @click.self="closeInviteModal"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="w-full max-w-lg rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl"
        >
          <!-- HEADER -->
          <div class="flex items-start justify-between gap-4">
            <div>
              <h3 class="text-xl font-bold">Çalışan Davet Et</h3>

              <p class="mt-2 text-sm text-base-content/60">
                Çalışan için bir davet bağlantısı oluşturun.
              </p>
            </div>

            <button
              type="button"
              class="btn btn-ghost btn-sm btn-circle"
              :disabled="inviting"
              @click="closeInviteModal"
            >
              ✕
            </button>
          </div>

          <!-- FORM -->
          <div v-if="!inviteResult" class="mt-6 space-y-5">
            <!-- Email -->
            <div>
              <label class="mb-2 block text-sm font-semibold"> E-posta </label>

              <input
                v-model="inviteEmail"
                type="email"
                class="input input-bordered w-full"
                placeholder="calisan@firma.com"
                :disabled="inviting"
                @keyup.enter="createInvitation"
              />
            </div>

            <!-- Rol -->
            <div>
              <label class="mb-2 block text-sm font-semibold"> Rol </label>

              <select
                v-model="inviteRoleCode"
                class="select select-bordered w-full cursor-pointer"
                :disabled="inviting"
              >
                <option value="EMPLOYEE">Çalışan</option>

                <option value="MANAGER">Takım Lideri</option>

                <option value="VIEWER">Görüntüleyici</option>
              </select>
            </div>

            <!-- Info -->
            <div class="rounded-xl bg-base-200/60 p-4">
              <p class="text-sm leading-6 text-base-content/60">
                Davet bağlantısı 7 gün boyunca geçerli olacaktır. Çalışan
                bağlantıyı kullanarak kendi şifresini belirleyecektir.
              </p>
            </div>

            <!-- Error -->
            <div v-if="inviteError" class="alert alert-error text-sm">
              {{ inviteError }}
            </div>

            <!-- Actions -->
            <div class="flex justify-end gap-3">
              <button
                type="button"
                class="btn btn-ghost"
                :disabled="inviting"
                @click="closeInviteModal"
              >
                Vazgeç
              </button>

              <button
                type="button"
                class="btn btn-primary"
                :disabled="inviting || !inviteEmail.trim()"
                @click="createInvitation"
              >
                <span
                  v-if="inviting"
                  class="loading loading-spinner loading-sm"
                />

                {{ inviting ? "Oluşturuluyor..." : "Davet Oluştur" }}
              </button>
            </div>
          </div>

          <!-- SUCCESS -->
          <div v-else class="mt-6 space-y-5">
            <div class="rounded-xl border border-success/30 bg-success/10 p-4">
              <div class="font-semibold text-success">
                Davet başarıyla oluşturuldu
              </div>

              <p class="mt-1 text-sm text-base-content/60">
                {{ inviteResult.invitation?.email }}
              </p>
            </div>

            <!-- Invite URL -->
            <div>
              <label class="mb-2 block text-sm font-semibold">
                Davet Bağlantısı
              </label>

              <div class="flex gap-2">
                <input
                  type="text"
                  class="input input-bordered w-full"
                  :value="inviteResult.invite_url"
                  readonly
                />

                <button
                  type="button"
                  class="btn btn-outline whitespace-nowrap min-w-28"
                  @click="copyInviteLink"
                >
                  {{ copied ? "Kopyalandı ✓" : "Kopyala" }}
                </button>
              </div>
            </div>

            <!-- Expire -->
            <div class="text-sm text-base-content/60">
              Son geçerlilik:
              <strong class="text-base-content">
                {{ new Date(inviteResult.expires_at).toLocaleString("tr-TR") }}
              </strong>
            </div>

            <div class="flex justify-end">
              <button
                type="button"
                class="btn btn-primary"
                @click="closeInviteModal"
              >
                Tamam
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
<style scoped>
.user-action-button {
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

.user-action-button:hover {
  transform: translateY(-1px);
}

.user-action-button:active {
  transform: translateY(0);
}

.user-action-button:focus-visible {
  outline: 2px solid rgb(99 102 241 / 80%);
  outline-offset: 2px;
}

/* GÖRÜNTÜLE */
.user-action-view {
  border-color: rgb(100 116 139 / 45%);
  background-color: rgb(100 116 139 / 10%);
  color: rgb(71 85 105);
}

.user-action-view:hover {
  border-color: rgb(71 85 105 / 75%);
  background-color: rgb(100 116 139 / 18%);
  color: rgb(30 41 59);
  box-shadow: 0 6px 16px rgb(15 23 42 / 10%);
}

/* DÜZENLE */
.user-action-edit {
  border-color: rgb(14 165 233 / 45%);
  background-color: rgb(14 165 233 / 10%);
  color: rgb(2 132 199);
}

.user-action-edit:hover {
  border-color: rgb(2 132 199 / 75%);
  background-color: rgb(14 165 233 / 18%);
  color: rgb(3 105 161);
  box-shadow: 0 6px 16px rgb(14 165 233 / 12%);
}

/* DURUM */
.user-action-status {
  border-color: rgb(202 138 4 / 45%);
  background-color: rgb(234 179 8 / 12%);
  color: rgb(161 98 7);
}

.user-action-status:hover {
  border-color: rgb(161 98 7 / 75%);
  background-color: rgb(234 179 8 / 20%);
  color: rgb(133 77 14);
  box-shadow: 0 6px 16px rgb(234 179 8 / 12%);
}

/* SİL */
.user-action-delete {
  border-color: rgb(220 38 38 / 40%);
  background-color: rgb(239 68 68 / 10%);
  color: rgb(220 38 38);
}

.user-action-delete:hover {
  border-color: rgb(185 28 28 / 75%);
  background-color: rgb(239 68 68 / 18%);
  color: rgb(185 28 28);
  box-shadow: 0 6px 16px rgb(239 68 68 / 12%);
}

/* DARK THEME OVERRIDES */
[data-theme="dark"] .user-action-view,
.dark .user-action-view {
  border-color: rgb(148 163 184 / 30%);
  background-color: rgb(148 163 184 / 8%);
  color: rgb(203 213 225);
}

[data-theme="dark"] .user-action-view:hover,
.dark .user-action-view:hover {
  border-color: rgb(148 163 184 / 65%);
  background-color: rgb(148 163 184 / 16%);
  color: rgb(255 255 255);
}

[data-theme="dark"] .user-action-edit,
.dark .user-action-edit {
  border-color: rgb(56 189 248 / 30%);
  background-color: rgb(56 189 248 / 8%);
  color: rgb(125 211 252);
}

[data-theme="dark"] .user-action-edit:hover,
.dark .user-action-edit:hover {
  border-color: rgb(56 189 248 / 68%);
  background-color: rgb(56 189 248 / 16%);
  color: rgb(186 230 253);
}

[data-theme="dark"] .user-action-status,
.dark .user-action-status {
  border-color: rgb(250 204 21 / 30%);
  background-color: rgb(250 204 21 / 8%);
  color: rgb(253 224 71);
}

[data-theme="dark"] .user-action-status:hover,
.dark .user-action-status:hover {
  border-color: rgb(250 204 21 / 68%);
  background-color: rgb(250 204 21 / 16%);
  color: rgb(254 240 138);
}

[data-theme="dark"] .user-action-delete,
.dark .user-action-delete {
  border-color: rgb(248 113 113 / 30%);
  background-color: rgb(248 113 113 / 8%);
  color: rgb(252 165 165);
}

[data-theme="dark"] .user-action-delete:hover,
.dark .user-action-delete:hover {
  border-color: rgb(248 113 113 / 68%);
  background-color: rgb(248 113 113 / 16%);
  color: rgb(254 202 202);
}

@media (max-width: 1280px) {
  .user-action-button {
    padding: 0.32rem 0.5rem;
    font-size: 0.68rem;
  }
}

.user-action-block {
  border-color: rgba(239, 68, 68, 0.28);
  background-color: rgba(239, 68, 68, 0.08);
  color: rgb(248, 113, 113);
}

.user-action-block:hover {
  border-color: rgba(239, 68, 68, 0.65);
  background-color: rgba(239, 68, 68, 0.16);
  color: rgb(254, 202, 202);
}
</style>
