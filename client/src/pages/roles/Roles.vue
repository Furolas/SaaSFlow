<script setup>
import { computed, onMounted, ref } from "vue";
import { useToast } from "vue-toastification";
import { useAuthStore } from "@/stores/auth";

import roleService from "@/services/role.service.js";

import { UsersRound } from "lucide-vue-next";
import PageHeader from "@/components/ui/PageHeader.vue";

const toast = useToast();

const authStore = useAuthStore();

const ROLE_LEVELS = {
  VIEWER: 10,
  EMPLOYEE: 20,
  MANAGER: 30,
  ADMIN: 40,
  OWNER: 50,
};

const canManageSelectedRole = computed(() => {
  if (!selectedRole.value) {
    return false;
  }

  const actorLevel = ROLE_LEVELS[authStore.tenantRoleCode] ?? 0;

  const targetLevel = ROLE_LEVELS[selectedRole.value.code] ?? 0;

  if (!actorLevel || !targetLevel) {
    return false;
  }

  if (selectedRole.value.code === "OWNER") {
    return false;
  }

  return actorLevel > targetLevel;
});

const canManageRole = (role) => {
  if (!role) {
    return false;
  }

  const actorLevel = ROLE_LEVELS[authStore.tenantRoleCode] ?? 0;

  const targetLevel = ROLE_LEVELS[role.code] ?? 0;

  if (!actorLevel || !targetLevel) {
    return false;
  }

  if (role.code === "OWNER") {
    return false;
  }

  return actorLevel > targetLevel;
};

const canAssignPermission = (permission) => {
  if (!canManageSelectedRole.value) {
    return false;
  }

  return authStore.hasPermission(permission.code);
};

const roles = ref([]);
const permissions = ref([]);

const loading = ref(true);
const saving = ref(false);

const selectedRole = ref(null);
const selectedPermissionIds = ref([]);

const roleLabels = {
  OWNER: "Patron",
  ADMIN: "Yönetici",
  MANAGER: "Takım Lideri",
  EMPLOYEE: "Çalışan",
  VIEWER: "Görüntüleyici",
};

const loadData = async () => {
  loading.value = true;

  try {
    const [rolesResponse, permissionsResponse] = await Promise.all([
      roleService.getRoles(),
      roleService.getPermissions(),
    ]);

    const roleOrder = {
      OWNER: 1,
      ADMIN: 2,
      MANAGER: 3,
      EMPLOYEE: 4,
      VIEWER: 5,
    };

    roles.value = [...(rolesResponse.data ?? [])].sort(
      (a, b) => (roleOrder[a.code] ?? 999) - (roleOrder[b.code] ?? 999),
    );
    permissions.value = permissionsResponse.data ?? [];

    const ownerRole = roles.value.find((role) => role.code === "OWNER");

    if (ownerRole) {
      await selectRole(ownerRole);
    }
  } catch (error) {
    toast.error(error.response?.data?.message || "Rol ve yetkiler alınamadı.");
  } finally {
    loading.value = false;
  }
};

const selectRole = async (role) => {
  selectedRole.value = role;
  selectedPermissionIds.value = [];

  try {
    const response = await roleService.getRolePermissions(role.id);

    selectedPermissionIds.value =
      response.data?.permissions?.map((permission) => permission.id) ?? [];
  } catch (error) {
    toast.error(error.response?.data?.message || "Rol yetkileri alınamadı.");
  }
};

const togglePermission = (permission) => {
  if (!canAssignPermission(permission)) {
    return;
  }

  const permissionId = permission.id;

  if (selectedPermissionIds.value.includes(permissionId)) {
    selectedPermissionIds.value = selectedPermissionIds.value.filter(
      (id) => id !== permissionId,
    );

    return;
  }

  selectedPermissionIds.value.push(permissionId);
};

const savePermissions = async () => {
  if (!selectedRole.value || !canManageSelectedRole.value) {
    return;
  }

  saving.value = true;

  try {
    await roleService.updateRolePermissions(
      selectedRole.value.id,
      selectedPermissionIds.value,
    );

    toast.success("Rol yetkileri güncellendi.");
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Rol yetkileri güncellenemedi.",
    );
  } finally {
    saving.value = false;
  }
};

onMounted(loadData);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <PageHeader title="Roller ve Yetkiler" :icon="UsersRound" />

      <div
        v-if="loading"
        class="rounded-xl border border-base-300 bg-base-100 p-6"
      >
        Roller ve yetkiler yükleniyor...
      </div>

      <div v-else class="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <!-- ROLES -->
        <div class="rounded-xl border border-base-300 bg-base-100 p-4">
          <h2 class="mb-4 font-semibold">Roller</h2>

          <div class="space-y-2">
            <button
              v-for="role in roles"
              :key="role.id"
              type="button"
              :class="[
                'flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition cursor-pointer',
                selectedRole?.id === role.id
                  ? 'border-primary bg-primary/10'
                  : 'border-base-300 hover:bg-base-200/60',
              ]"
              @click="selectRole(role)"
            >
              <div>
                <div class="font-semibold">
                  {{ roleLabels[role.code] || role.name }}
                </div>

                <div class="mt-1 text-xs text-base-content/50">
                  {{ role.code }}
                </div>
              </div>

              <span
                v-if="!canManageRole(role)"
                class="badge badge-ghost badge-sm"
              >
                Kilitli
              </span>
            </button>
          </div>
        </div>

        <!-- PERMISSIONS -->
        <div class="rounded-xl border border-base-300 bg-base-100 p-6">
          <div
            v-if="!selectedRole"
            class="py-14 text-center text-base-content/50"
          >
            Yetkilerini görüntülemek için bir rol seçin.
          </div>

          <template v-else>
            <div
              class="flex flex-col gap-3 border-b border-base-300 pb-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 class="text-xl font-bold">
                  {{ roleLabels[selectedRole.code] || selectedRole.name }}
                </h2>

                <p class="mt-1 text-sm text-base-content/60">
                  Bu role atanmış erişim yetkileri.
                </p>
              </div>

              <button
                type="button"
                class="btn btn-primary"
                :disabled="saving || !canManageSelectedRole"
                @click="savePermissions"
              >
                <span
                  v-if="saving"
                  class="loading loading-spinner loading-sm"
                />

                {{ saving ? "Kaydediliyor..." : "Yetkileri Kaydet" }}
              </button>
            </div>

            <div
              v-if="selectedRole.code === 'OWNER'"
              class="mt-5 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm"
            >
              Patron rolünün yetkileri güvenlik nedeniyle değiştirilemez.
            </div>

            <div class="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <button
                v-for="permission in permissions"
                :key="permission.id"
                type="button"
                :disabled="!canAssignPermission(permission)"
                :class="[
                  'flex items-start gap-3 rounded-xl border p-4 text-left transition',
                  selectedPermissionIds.includes(permission.id)
                    ? 'border-primary bg-primary/10'
                    : 'border-base-300 hover:bg-base-200/60',
                  !canAssignPermission(permission)
                    ? 'cursor-not-allowed opacity-70'
                    : 'cursor-pointer',
                ]"
                @click="togglePermission(permission)"
              >
                <input
                  type="checkbox"
                  class="checkbox checkbox-primary checkbox-sm mt-0.5"
                  :checked="selectedPermissionIds.includes(permission.id)"
                  :disabled="!canAssignPermission(permission)"
                  tabindex="-1"
                />

                <div>
                  <div class="font-medium">
                    {{ permission.name }}
                  </div>

                  <div class="mt-1 text-xs text-base-content/50">
                    {{ permission.code }}
                  </div>
                </div>
              </button>
            </div>
          </template>
        </div>
      </div>
    </section>
  </div>
</template>
