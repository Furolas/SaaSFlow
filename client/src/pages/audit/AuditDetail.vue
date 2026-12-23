<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import auditService from "@/services/audit.service";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(true);
const log = ref(null);

const actionLabels = {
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

const entityLabels = {
  TEAM: "Takım",
  USER: "Çalışan",
  CUSTOMER: "Müşteri",
  COMPANY: "Firma",
  LEAD: "Lead",
  SUBSCRIPTION: "Abonelik",
  ROLE: "Rol",
  PERMISSION: "Yetki",
};

const actionBadgeClass = computed(() => {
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

  return classes[log.value?.action] || "badge-ghost";
});

const hasOldValues = computed(() => {
  return log.value?.old_values && Object.keys(log.value.old_values).length > 0;
});

const hasNewValues = computed(() => {
  return log.value?.new_values && Object.keys(log.value.new_values).length > 0;
});

const fetchLog = async () => {
  loading.value = true;

  try {
    const response = await auditService.getById(route.params.id);

    log.value = response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || "Audit kaydı alınamadı.");

    router.push("/audit");
  } finally {
    loading.value = false;
  }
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
  return actionLabels[action] || action || "-";
};

const formatEntity = (entity) => {
  return entityLabels[entity] || entity || "-";
};

const formatJson = (value) => {
  if (!value) {
    return "-";
  }

  return JSON.stringify(value, null, 2);
};

const getBrowserName = (userAgent) => {
  if (!userAgent) {
    return "-";
  }

  if (userAgent.includes("Edg/")) {
    return "Microsoft Edge";
  }

  if (userAgent.includes("OPR/") || userAgent.includes("Opera")) {
    return "Opera";
  }

  if (userAgent.includes("Chrome/")) {
    return "Google Chrome";
  }

  if (userAgent.includes("Firefox/")) {
    return "Mozilla Firefox";
  }

  if (userAgent.includes("Safari/") && !userAgent.includes("Chrome/")) {
    return "Safari";
  }

  return userAgent;
};

const goBack = () => {
  router.push("/audit");
};

onMounted(() => {
  fetchLog();
});
</script>

<template>
  <section class="mx-auto max-w-6xl space-y-6">
    <header
      class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div>
        <h1 class="text-3xl font-bold">Audit Kaydı Detayı</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Gerçekleştirilen işlemin ayrıntılarını inceleyin.
        </p>
      </div>
    </header>

    <div
      v-if="loading"
      class="rounded-2xl border border-base-300 bg-base-100 p-6"
    >
      Audit kaydı yükleniyor...
    </div>

    <template v-else-if="log">
      <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
        <div
          class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <div class="flex flex-wrap items-center gap-3">
              <span class="badge badge-lg" :class="actionBadgeClass">
                {{ formatAction(log.action) }}
              </span>

              <span class="badge badge-outline badge-lg">
                {{ formatEntity(log.entity) }}
              </span>
            </div>

            <h2 class="mt-5 text-2xl font-bold">
              {{ log.metadata?.message || "Audit işlemi" }}
            </h2>

            <p class="mt-2 text-sm text-base-content/60">
              Kayıt ID: {{ log.id }}
            </p>
          </div>

          <div class="text-left sm:text-right">
            <p class="text-sm text-base-content/60">İşlem Tarihi</p>

            <p class="mt-1 font-semibold">
              {{ formatDate(log.created_at) }}
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
          <h3 class="text-lg font-semibold">İşlem Bilgileri</h3>

          <dl class="mt-5 space-y-4">
            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">İşlem</dt>

              <dd class="text-right font-medium">
                {{ formatAction(log.action) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Modül</dt>

              <dd class="text-right font-medium">
                {{ formatEntity(log.entity) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Varlık ID</dt>

              <dd class="max-w-xs break-all text-right font-medium">
                {{ log.entity_id || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Açıklama</dt>

              <dd class="max-w-sm text-right font-medium">
                {{ log.metadata?.message || "-" }}
              </dd>
            </div>
          </dl>
        </div>

        <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
          <h3 class="text-lg font-semibold">Çalışan ve İstek Bilgileri</h3>

          <dl class="mt-5 space-y-4">
            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Çalışan</dt>

              <dd class="text-right font-medium">
                {{ log.profile?.full_name || log.profile?.email || "Sistem" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">E-posta</dt>

              <dd class="text-right font-medium">
                {{ log.profile?.email || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Rol</dt>

              <dd class="text-right font-medium">
                {{ log.profile?.role?.name || log.profile?.role?.code || "-" }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">IP Adresi</dt>

              <dd class="text-right font-medium">
                {{ formatIpAddress(log.ip_address) }}
              </dd>
            </div>

            <div class="flex justify-between gap-4">
              <dt class="text-base-content/60">Tarayıcı</dt>

              <dd class="max-w-sm text-right font-medium">
                {{ getBrowserName(log.user_agent) }}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div
        v-if="log.metadata"
        class="rounded-2xl border border-base-300 bg-base-100 p-6"
      >
        <h3 class="text-lg font-semibold">Ek Bilgiler</h3>

        <pre class="audit-json mt-5">{{ formatJson(log.metadata) }}</pre>
      </div>

      <div
        v-if="hasOldValues || hasNewValues"
        class="grid grid-cols-1 gap-6 xl:grid-cols-2"
      >
        <div
          v-if="hasOldValues"
          class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
        >
          <div class="border-b border-base-300 bg-error/5 px-6 py-4">
            <h3 class="font-semibold text-error">Eski Değerler</h3>
          </div>

          <div class="p-6">
            <pre class="audit-json">{{ formatJson(log.old_values) }}</pre>
          </div>
        </div>

        <div
          v-if="hasNewValues"
          class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
        >
          <div class="border-b border-base-300 bg-success/5 px-6 py-4">
            <h3 class="font-semibold text-success">Yeni Değerler</h3>
          </div>

          <div class="p-6">
            <pre class="audit-json">{{ formatJson(log.new_values) }}</pre>
          </div>
        </div>
      </div>

      <div
        v-else
        class="rounded-2xl border border-base-300 bg-base-100 p-8 text-center text-base-content/60"
      >
        Bu işlem için eski veya yeni değer kaydı bulunmuyor.
      </div>
    </template>
  </section>
</template>

<style scoped>
.audit-json {
  max-height: 32rem;
  overflow: auto;
  border: 1px solid rgb(148 163 184 / 22%);
  border-radius: 0.75rem;
  background-color: rgb(15 23 42 / 4%);
  padding: 1rem;
  color: inherit;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
    monospace;
  font-size: 0.78rem;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

[data-theme="dark"] .audit-json,
.dark .audit-json {
  border-color: rgb(148 163 184 / 18%);
  background-color: rgb(2 6 23 / 32%);
}
</style>
