<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import userService from "../../services/user.service.js";

const route = useRoute();
const router = useRouter();

const user = ref(null);
const loading = ref(true);
const errorMessage = ref("");

const roleLabels = {
  OWNER: "Patron",
  ADMIN: "Yönetici",
  MANAGER: "Takım Lideri",
  EMPLOYEE: "Çalışan",
  VIEWER: "Görüntüleyici",
};

const statusLabels = {
  active: "Aktif",
  inactive: "Pasif",
  blocked: "Engelli",
};

const formatDate = (date) => {
  if (!date) {
    return "Kayıt yok";
  }

  return new Date(date).toLocaleString("tr-TR");
};

const fetchUser = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await userService.getById(route.params.id);
    user.value = response.data;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Çalışan bilgileri alınamadı.";
  } finally {
    loading.value = false;
  }
};

const goBack = () => {
  router.push("/users");
};

onMounted(() => {
  fetchUser();
});
</script>

<template>
  <section class="mx-auto max-w-5xl space-y-6">
    <header
      class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div>
        <h1 class="mt-3 text-3xl font-bold">Çalışan Detayı</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Çalışanın profil, rol ve erişim bilgilerini görüntüleyin.
        </p>
      </div>
    </header>

    <div
      v-if="loading"
      class="rounded-xl border border-base-300 bg-base-100 p-6"
    >
      Çalışan bilgileri yükleniyor...
    </div>

    <div v-else-if="errorMessage" class="alert alert-error">
      {{ errorMessage }}
    </div>

    <template v-else-if="user">
      <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            class="flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 text-2xl font-bold text-primary"
          >
            {{
              (user.full_name || user.email || "?")
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            }}
          </div>

          <div class="min-w-0 flex-1">
            <h2 class="truncate text-2xl font-bold">
              {{ user.full_name || "İsimsiz Çalışan" }}
            </h2>

            <p class="mt-1 text-base-content/60">
              {{ user.email || "-" }}
            </p>

            <div class="mt-3 flex flex-wrap gap-2">
              <span class="badge badge-primary">
                {{ roleLabels[user.role?.code] || "-" }}
              </span>

              <span
                class="badge"
                :class="{
                  'badge-success': user.status === 'active',
                  'badge-warning': user.status === 'inactive',
                  'badge-error': user.status === 'blocked',
                }"
              >
                {{ statusLabels[user.status] || user.status }}
              </span>
            </div>
          </div>

          <RouterLink :to="`/users/edit/${user.id}`" class="btn btn-primary">
            Düzenle
          </RouterLink>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
          <h3 class="text-lg font-semibold">Profil Bilgileri</h3>

          <dl class="mt-5 space-y-4">
            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Telefon</dt>
              <dd class="text-right font-medium">
                {{ user.phone || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Ünvan</dt>
              <dd class="text-right font-medium">
                {{ user.job_title || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Personel No</dt>
              <dd class="text-right font-medium">
                {{ user.employee_no || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Dil</dt>
              <dd class="text-right font-medium">
                {{ user.language || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Saat Dilimi</dt>
              <dd class="text-right font-medium">
                {{ user.timezone || "-" }}
              </dd>
            </div>
          </dl>
        </div>

        <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
          <h3 class="text-lg font-semibold">Sistem Bilgileri</h3>

          <dl class="mt-5 space-y-4">
            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Son Giriş</dt>
              <dd class="text-right font-medium">
                {{ formatDate(user.last_login_at) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Oluşturulma</dt>
              <dd class="text-right font-medium">
                {{ formatDate(user.created_at) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Güncellenme</dt>
              <dd class="text-right font-medium">
                {{ formatDate(user.updated_at) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Rol</dt>
              <dd class="text-right font-medium">
                {{ roleLabels[user.role?.code] || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Durum</dt>
              <dd class="text-right font-medium">
                {{ statusLabels[user.status] || user.status }}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </template>
  </section>
</template>
