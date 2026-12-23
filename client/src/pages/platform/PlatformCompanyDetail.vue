<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import platformService from "@/services/platform.service";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(true);
const companyData = ref(null);

const company = computed(() => companyData.value?.company || null);
const owner = computed(() => companyData.value?.owner || null);
const usage = computed(() => companyData.value?.usage || {});

const fetchCompany = async () => {
  loading.value = true;

  try {
    const response = await platformService.getCompanyById(route.params.id);

    companyData.value = response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || "Şirket detayları alınamadı.");

    router.push("/platform/companies");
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

const formatPlan = (plan) => {
  const labels = {
    free: "Free",
    starter: "Starter",
    pro: "Pro",
    enterprise: "Enterprise",
  };

  return labels[plan] || plan || "-";
};

const formatStatus = (status) => {
  const labels = {
    active: "Aktif",
    inactive: "Pasif",
    suspended: "Askıya Alındı",
  };

  return labels[status] || status || "-";
};

const getStatusClass = (status) => {
  const classes = {
    active: "badge-success",
    inactive: "badge-ghost",
    suspended: "badge-warning",
  };

  return classes[status] || "badge-ghost";
};

const goBack = () => {
  router.push("/platform/companies");
};

onMounted(fetchCompany);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header
        class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 class="text-3xl font-bold">Şirket Detayı</h1>

          <p class="mt-2 text-sm text-base-content/60">
            Tenant şirketinin bilgilerini ve kullanım durumunu görüntüleyin.
          </p>
        </div>
      </header>

      <div
        v-if="loading"
        class="rounded-2xl border border-base-300 bg-base-100 p-6"
      >
        Şirket bilgileri yükleniyor...
      </div>

      <template v-else-if="company">
        <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
          <div
            class="flex flex-col gap-5 md:flex-row md:items-start md:justify-between"
          >
            <div>
              <div class="flex flex-wrap items-center gap-3">
                <h2 class="text-2xl font-bold">
                  {{ company.name }}
                </h2>

                <span class="badge badge-outline">
                  {{ formatPlan(company.plan) }}
                </span>

                <span class="badge" :class="getStatusClass(company.status)">
                  {{ formatStatus(company.status) }}
                </span>
              </div>

              <p class="mt-2 text-sm text-base-content/60">
                {{ company.email || "E-posta bilgisi yok" }}
              </p>
            </div>

            <div class="text-left md:text-right">
              <p class="text-sm text-base-content/60">Oluşturulma</p>

              <p class="mt-1 font-semibold">
                {{ formatDate(company.created_at) }}
              </p>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div class="rounded-2xl border border-base-300 bg-base-100 p-5">
            <p class="text-sm text-base-content/60">Çalışanlar</p>

            <p class="mt-2 text-3xl font-bold">
              {{ usage.customers ?? 0 }}
            </p>
          </div>

          <div class="rounded-2xl border border-base-300 bg-base-100 p-5">
            <p class="text-sm text-base-content/60">Leadler</p>

            <p class="mt-2 text-3xl font-bold">
              {{ usage.leads ?? 0 }}
            </p>
          </div>

          <div class="rounded-2xl border border-base-300 bg-base-100 p-5">
            <p class="text-sm text-base-content/60">Takımlar</p>

            <p class="mt-2 text-3xl font-bold">
              {{ usage.teams ?? 0 }}
            </p>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
            <h3 class="text-lg font-semibold">Şirket Bilgileri</h3>

            <dl class="mt-5 space-y-4">
              <div class="flex justify-between gap-4">
                <dt class="text-base-content/60">E-posta</dt>
                <dd class="text-right font-medium">
                  {{ company.email || "-" }}
                </dd>
              </div>

              <div class="flex justify-between gap-4">
                <dt class="text-base-content/60">Telefon</dt>
                <dd class="text-right font-medium">
                  {{ company.phone || "-" }}
                </dd>
              </div>

              <div class="flex justify-between gap-4">
                <dt class="text-base-content/60">Website</dt>
                <dd class="max-w-sm break-all text-right font-medium">
                  {{ company.website || "-" }}
                </dd>
              </div>

              <div class="flex justify-between gap-4">
                <dt class="text-base-content/60">Sektör</dt>
                <dd class="text-right font-medium">
                  {{ company.industry || "-" }}
                </dd>
              </div>

              <div class="flex justify-between gap-4">
                <dt class="text-base-content/60">Şehir</dt>
                <dd class="text-right font-medium">
                  {{ company.city || "-" }}
                </dd>
              </div>

              <div class="flex justify-between gap-4">
                <dt class="text-base-content/60">Ülke</dt>
                <dd class="text-right font-medium">
                  {{ company.country || "-" }}
                </dd>
              </div>
            </dl>
          </div>

          <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
            <h3 class="text-lg font-semibold">Şirket Sahibi</h3>

            <div v-if="owner" class="mt-5">
              <div class="flex items-center gap-4">
                <div
                  class="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary"
                >
                  {{
                    (owner.full_name || owner.email || "?")
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()
                  }}
                </div>

                <div>
                  <p class="font-semibold">
                    {{ owner.full_name || owner.email || "İsimsiz Çalışan" }}
                  </p>

                  <p class="text-sm text-base-content/60">
                    {{ owner.email || "-" }}
                  </p>
                </div>
              </div>

              <dl class="mt-6 space-y-4">
                <div class="flex justify-between gap-4">
                  <dt class="text-base-content/60">Rol</dt>

                  <dd class="text-right font-medium">
                    {{ owner.role?.name || owner.role?.code || "-" }}
                  </dd>
                </div>

                <div class="flex justify-between gap-4">
                  <dt class="text-base-content/60">Durum</dt>

                  <dd class="text-right font-medium">
                    {{ formatStatus(owner.status) }}
                  </dd>
                </div>

                <div class="flex justify-between gap-4">
                  <dt class="text-base-content/60">Kayıt Tarihi</dt>

                  <dd class="text-right font-medium">
                    {{ formatDate(owner.created_at) }}
                  </dd>
                </div>
              </dl>
            </div>

            <div
              v-else
              class="mt-5 rounded-xl border border-dashed border-base-300 p-6 text-center text-base-content/60"
            >
              Bu şirkete atanmış OWNER bulunamadı.
            </div>
          </div>
        </div>

        <div class="rounded-2xl border border-base-300 bg-base-100 p-6">
          <h3 class="text-lg font-semibold">Açıklama</h3>

          <p class="mt-4 text-base-content/70">
            {{ company.description || "Açıklama bulunmuyor." }}
          </p>
        </div>
      </template>
    </section>
  </div>
</template>
