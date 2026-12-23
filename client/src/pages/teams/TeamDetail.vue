<script setup>
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import { useAuthStore } from "@/stores/auth";

import teamService from "@/services/team.service";
import userService from "@/services/user.service";

const authStore = useAuthStore();

const canUpdateTeam = computed(() => authStore.hasPermission("teams.update"));

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(true);
const team = ref(null);

const members = ref([]);
const allUsers = ref([]);
const membersLoading = ref(false);

const memberModal = ref(false);
const addingMember = ref(false);
const selectedProfileId = ref("");

const removeModal = ref(false);
const removingMember = ref(false);
const selectedMember = ref(null);
const mainElement = ref(null);
const previousMainOverflowY = ref("");

const roleLabels = {
  OWNER: "Patron",
  ADMIN: "Yönetici",
  MANAGER: "Takım Lideri",
  EMPLOYEE: "Çalışan",
  VIEWER: "Görüntüleyici",
};

const availableUsers = computed(() => {
  const memberIds = new Set(members.value.map((member) => member.profile_id));

  return allUsers.value.filter((user) => {
    return user.status === "active" && !memberIds.has(user.id);
  });
});

const fetchTeam = async () => {
  loading.value = true;

  try {
    const response = await teamService.getById(route.params.id);

    team.value = response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || "Takım bilgileri alınamadı.";

    toast.error(message);
    router.push("/teams");
  } finally {
    loading.value = false;
  }
};

const fetchMembers = async () => {
  membersLoading.value = true;

  try {
    const response = await teamService.getMembers(route.params.id);

    members.value = response.data;
  } catch (error) {
    const message = error.response?.data?.message || "Takım üyeleri alınamadı.";

    toast.error(message);
  } finally {
    membersLoading.value = false;
  }
};

const fetchUsers = async () => {
  try {
    const response = await userService.getAll({
      page: 1,
      limit: 100,
      status: "active",
    });

    allUsers.value = response.data.users;
  } catch (error) {
    const message =
      error.response?.data?.message || "Çalışan listesi alınamadı.";

    toast.error(message);
  }
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString("tr-TR");
};

const getInitials = (name, email) => {
  const value = name || email || "?";

  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

const formatRole = (role) => {
  return roleLabels[role?.code] || role?.name || "Rol yok";
};

const openMemberModal = () => {
  selectedProfileId.value = "";
  memberModal.value = true;
};

const closeMemberModal = () => {
  if (addingMember.value) {
    return;
  }

  memberModal.value = false;
  selectedProfileId.value = "";
};

const addMember = async () => {
  if (!selectedProfileId.value) {
    toast.error("Lütfen Çalışan seçin.");
    return;
  }

  if (addingMember.value) {
    return;
  }

  addingMember.value = true;

  try {
    await teamService.addMember(route.params.id, selectedProfileId.value);

    toast.success("Üye takıma eklendi.");

    memberModal.value = false;
    selectedProfileId.value = "";

    await fetchMembers();
  } catch (error) {
    const message = error.response?.data?.message || "Üye eklenemedi.";

    toast.error(message);
  } finally {
    addingMember.value = false;
  }
};

const openRemoveModal = (member) => {
  selectedMember.value = member;
  removeModal.value = true;
};

const closeRemoveModal = () => {
  if (removingMember.value) {
    return;
  }

  removeModal.value = false;
  selectedMember.value = null;
};

const confirmRemoveMember = async () => {
  if (!selectedMember.value || removingMember.value) {
    return;
  }

  const profileId = selectedMember.value.profile_id;

  removingMember.value = true;

  try {
    await teamService.removeMember(route.params.id, profileId);

    toast.success("Üye takımdan çıkarıldı.");

    removeModal.value = false;
    selectedMember.value = null;

    await fetchMembers();
  } catch (error) {
    const message = error.response?.data?.message || "Üye çıkarılamadı.";

    toast.error(message);
  } finally {
    removingMember.value = false;
  }
};

onMounted(async () => {
  mainElement.value = document.querySelector("main");

  if (mainElement.value) {
    previousMainOverflowY.value = mainElement.value.style.overflowY;
    mainElement.value.style.overflowY = "hidden";
  }

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  const requests = [fetchTeam(), fetchMembers()];

  if (canUpdateTeam.value) {
    requests.push(fetchUsers());
  }

  await Promise.all(requests);
});

onUnmounted(() => {
  if (mainElement.value) {
    mainElement.value.style.overflowY = previousMainOverflowY.value;
  }

  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
});
</script>
<template>
  <section v-if="loading" class="h-full overflow-hidden p-4 lg:p-6">
    <div class="rounded-xl border border-base-300 bg-base-100 p-6">
      Takım yükleniyor...
    </div>
  </section>

  <section
    v-else-if="team"
    class="flex h-full flex-col gap-4 overflow-hidden p-4 lg:p-6"
  >
    <header
      class="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div>
        <h1 class="text-3xl font-bold">
          {{ team.name }}
        </h1>

        <p class="mt-2 text-sm text-base-content/60">
          Takım bilgilerini ve üyelerini görüntüleyin.
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <RouterLink
          v-if="canUpdateTeam"
          :to="`/teams/edit/${team.id}`"
          class="btn btn-primary"
        >
          Düzenle
        </RouterLink>
      </div>
    </header>

    <div class="shrink-0 rounded-2xl border border-base-300 bg-base-100 p-5">
      <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div
          class="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-2xl font-bold text-primary"
        >
          {{ getInitials(team.name) }}
        </div>

        <div class="min-w-0 flex-1">
          <h2 class="truncate text-2xl font-bold">
            {{ team.name }}
          </h2>

          <p class="mt-2 max-w-3xl text-base-content/60">
            {{ team.description || "Açıklama girilmemiş." }}
          </p>

          <div class="mt-4">
            <span class="badge badge-primary"> {{ members.length }} Üye </span>
          </div>
        </div>
      </div>
    </div>

    <div class="grid shrink-0 grid-cols-1 gap-4 lg:grid-cols-2">
      <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
        <h3 class="text-lg font-semibold">Takım Bilgileri</h3>

        <dl class="mt-5 space-y-4">
          <div class="flex justify-between gap-4">
            <dt class="text-base-content/60">Takım Adı</dt>

            <dd class="text-right font-medium">
              {{ team.name }}
            </dd>
          </div>

          <div class="flex justify-between gap-4">
            <dt class="text-base-content/60">Açıklama</dt>

            <dd class="max-w-sm text-right font-medium">
              {{ team.description || "-" }}
            </dd>
          </div>
        </dl>
      </div>

      <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
        <h3 class="text-lg font-semibold">Sistem Bilgileri</h3>

        <dl class="mt-5 space-y-4">
          <div class="flex justify-between gap-4">
            <dt class="text-base-content/60">Oluşturulma</dt>

            <dd class="text-right font-medium">
              {{ formatDate(team.created_at) }}
            </dd>
          </div>

          <div class="flex justify-between gap-4">
            <dt class="text-base-content/60">Güncellenme</dt>

            <dd class="text-right font-medium">
              {{ formatDate(team.updated_at) }}
            </dd>
          </div>

          <div class="flex justify-between gap-4">
            <dt class="text-base-content/60">Takım Üyesi</dt>

            <dd class="text-right font-medium">{{ members.length }} Kişi</dd>
          </div>
        </dl>
      </div>
    </div>

    <div
      class="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100"
    >
      <div
        class="flex flex-col gap-4 border-b border-base-300 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h3 class="text-lg font-semibold">Takım Üyeleri</h3>

          <p class="mt-1 text-sm text-base-content/60">
            {{
              canUpdateTeam
                ? "Takıma bağlı çalışanları yönetin."
                : "Takıma bağlı çalışanları görüntüleyin."
            }}

            
          </p>
        </div>

        <button
          v-if="canUpdateTeam"
          type="button"
          class="btn btn-primary btn-sm mt-5"
          @click="openMemberModal"
        >
          Üye Ekle
        </button>
      </div>

      <div v-if="membersLoading" class="p-6">Takım üyeleri yükleniyor...</div>

      <div
        v-else-if="members.length === 0"
        class="flex min-h-[220px] flex-col items-center justify-center px-6 py-10 text-center"
      >
        <div
          class="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-2xl text-primary"
        >
          👥
        </div>

        <h4 class="mt-4 text-base font-semibold">
          Bu takımda henüz üye bulunmuyor
        </h4>

        <p class="mt-2 max-w-md text-sm leading-6 text-base-content/50">
          <template v-if="canUpdateTeam">
            Bu takıma çalışan ekleyerek ekip yapısını oluşturmaya
            başlayabilirsiniz.
          </template>

          <template v-else>
            Bu takım için henüz herhangi bir çalışan atanmamış.
          </template>
        </p>

        <button
          v-if="canUpdateTeam"
          type="button"
          class="btn btn-primary btn-sm mt-5 min-w-28"
          @click="openMemberModal"
        >
          Üye Ekle
        </button>
      </div>

      <div
        v-else
        class="team-member-scroll min-h-0 flex-1 divide-y divide-base-300 overflow-y-auto"
      >
        <div
          v-for="member in members"
          :key="member.profile_id"
          class="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center"
        >
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 font-bold text-primary"
          >
            {{ getInitials(member.profile?.full_name, member.profile?.email) }}
          </div>

          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold">
              {{ member.profile?.full_name || "İsimsiz Çalışan" }}
            </p>

            <p class="truncate text-sm text-base-content/60">
              {{ member.profile?.email || "-" }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <span class="badge badge-outline">
              {{ formatRole(member.profile?.role) }}
            </span>

            <span class="text-xs text-base-content/50">
              {{ formatDate(member.created_at) }}
            </span>

            <button
              v-if="canUpdateTeam"
              type="button"
              class="btn btn-error btn-outline btn-sm"
              @click="openRemoveModal(member)"
            >
              Takımdan Çıkar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Üye ekleme modalı -->
    <div
      v-if="canUpdateTeam && memberModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      @click.self="closeMemberModal"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-member-title"
        class="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl"
      >
        <div class="flex items-start justify-between gap-4">
          <div>
            <h3 id="add-member-title" class="text-xl font-bold">
              Takıma Üye Ekle
            </h3>

            <p class="mt-2 text-sm text-base-content/60">
              Aktif çalışanlardan birini seçin.
            </p>
          </div>

          <button
            type="button"
            class="btn btn-ghost btn-sm btn-circle"
            :disabled="addingMember"
            aria-label="Modalı kapat"
            @click="closeMemberModal"
          >
            ✕
          </button>
        </div>

        <div class="mt-6">
          <label class="label" for="member-profile">
            <span class="label-text font-medium"> Çalışan </span>
          </label>

          <select
            id="member-profile"
            v-model="selectedProfileId"
            class="select select-bordered w-full bg-base-100 text-base-content cursor-pointer"
            :disabled="addingMember || availableUsers.length === 0"
          >
            <option value="">Çalışan seçin</option>

            <option
              v-for="user in availableUsers"
              :key="user.id"
              :value="user.id"
            >
              {{ user.full_name || user.email || "İsimsiz Çalışan" }}
              — {{ user.email || "E-posta yok" }}
            </option>
          </select>

          <p
            v-if="availableUsers.length === 0"
            class="mt-3 text-sm text-warning"
          >
            Eklenebilecek aktif çalışan bulunmuyor.
          </p>
        </div>

        <div class="mt-8 flex justify-end gap-3">
          <button
            type="button"
            class="btn btn-ghost"
            :disabled="addingMember"
            @click="closeMemberModal"
          >
            Vazgeç
          </button>

          <button
            type="button"
            class="btn btn-primary"
            :disabled="addingMember || !selectedProfileId"
            @click="addMember"
          >
            <span
              v-if="addingMember"
              class="loading loading-spinner loading-sm"
            />

            {{ addingMember ? "Ekleniyor..." : "Üyeyi Ekle" }}
          </button>
        </div>
      </div>
    </div>

    <!-- Üye çıkarma modalı -->
    <div
      v-if="canUpdateTeam && removeModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      @click.self="closeRemoveModal"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-member-title"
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

        <h3 id="remove-member-title" class="mt-6 text-xl font-bold">
          Üye takımdan çıkarılsın mı?
        </h3>

        <p class="mt-3 text-base-content/60">
          <strong class="text-base-content">
            {{ selectedMember?.profile?.full_name || "Bu çalışan" }}
          </strong>

          takım üyeliğinden çıkarılacak.
        </p>

        <div class="mt-8 grid grid-cols-2 gap-3">
          <button
            type="button"
            class="btn btn-outline"
            :disabled="removingMember"
            @click="closeRemoveModal"
          >
            Vazgeç
          </button>

          <button
            type="button"
            class="btn btn-error"
            :disabled="removingMember"
            @click="confirmRemoveMember"
          >
            <span
              v-if="removingMember"
              class="loading loading-spinner loading-sm"
            />

            {{ removingMember ? "Çıkarılıyor..." : "Takımdan Çıkar" }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.team-member-scroll {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.team-member-scroll::-webkit-scrollbar {
  display: none;
}
</style>
