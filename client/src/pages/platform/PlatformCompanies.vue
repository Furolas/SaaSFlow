<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import platformService from "@/services/platform.service";

const router = useRouter();
const toast = useToast();

const loading = ref(true);
const companies = ref([]);

const search = ref("");
const status = ref("");
const plan = ref("");

const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
});

let searchTimer = null;

const fetchCompanies = async () => {
  loading.value = true;

  try {
    const response = await platformService.getCompanies({
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: search.value,
      status: status.value,
      plan: plan.value,
      sortBy: "created_at",
      sortOrder: "desc",
    });

    companies.value = response.data.companies;
    pagination.value = response.data.pagination;
  } catch (error) {
    toast.error(error.response?.data?.message || "Şirketler alınamadı.");
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    pagination.value.page = 1;
    fetchCompanies();
  }, 400);
};

const handleFilter = () => {
  pagination.value.page = 1;
  fetchCompanies();
};

const clearFilters = () => {
  search.value = "";
  status.value = "";
  plan.value = "";
  pagination.value.page = 1;

  fetchCompanies();
};

const goToPreviousPage = () => {
  if (!pagination.value.hasPreviousPage) {
    return;
  }

  pagination.value.page -= 1;
  fetchCompanies();
};

const goToNextPage = () => {
  if (!pagination.value.hasNextPage) {
    return;
  }

  pagination.value.page += 1;
  fetchCompanies();
};

const openCompany = (companyId) => {
  router.push(`/platform/companies/${companyId}`);
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleString("tr-TR");
};

const formatPlan = (value) => {
  const labels = {
    free: "Free",
    starter: "Starter",
    pro: "Pro",
    enterprise: "Enterprise",
  };

  return labels[value] || value || "-";
};

const formatStatus = (value) => {
  const labels = {
    active: "Aktif",
    inactive: "Pasif",
    suspended: "Askıya Alındı",
  };

  return labels[value] || value || "-";
};

const getStatusClass = (value) => {
  const classes = {
    active: "badge-success",
    inactive: "badge-ghost",
    suspended: "badge-warning",
  };

  return classes[value] || "badge-ghost";
};

onMounted(fetchCompanies);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">Şirketler</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Platforma kayıtlı tüm tenant şirketleri görüntüleyin.
        </p>
      </header>

      <div class="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_180px_180px_auto]">
        <input
          v-model="search"
          type="text"
          class="input input-bordered w-full"
          placeholder="Şirket adı, e-posta veya telefon ara..."
          @input="handleSearch"
        />

        <select
          v-model="status"
          class="select select-bordered w-full"
          @change="handleFilter"
        >
          <option value="">Tüm Durumlar</option>

          <option value="active">Aktif</option>

          <option value="inactive">Pasif</option>

          <option value="suspended">Askıya Alındı</option>
        </select>

        <select
          v-model="plan"
          class="select select-bordered w-full"
          @change="handleFilter"
        >
          <option value="">Tüm Planlar</option>

          <option value="free">Free</option>

          <option value="starter">Starter</option>

          <option value="pro">Pro</option>

          <option value="enterprise">Enterprise</option>
        </select>

        <button
          type="button"
          class="btn btn-ghost"
          :disabled="!search && !status && !plan"
          @click="clearFilters"
        >
          Temizle
        </button>
      </div>

      <div
        v-if="loading"
        class="rounded-2xl border border-base-300 bg-base-100 p-6"
      >
        Şirketler yükleniyor...
      </div>

      <div
        v-else
        class="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
      >
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Şirket</th>
                <th>Plan</th>
                <th>Durum</th>
                <th>Çalışan</th>
                <th>Müşteri</th>
                <th>Lead</th>
                <th>Takım</th>
                <th>Oluşturulma</th>
                <th class="text-center">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="company in companies" :key="company.id">
                <td>
                  <div class="min-w-48">
                    <p class="font-semibold">
                      {{ company.name }}
                    </p>

                    <p
                      v-if="company.email"
                      class="mt-1 text-xs text-base-content/50"
                    >
                      {{ company.email }}
                    </p>
                  </div>
                </td>

                <td>
                  <span class="badge badge-outline">
                    {{ formatPlan(company.plan) }}
                  </span>
                </td>

                <td>
                  <span class="badge" :class="getStatusClass(company.status)">
                    {{ formatStatus(company.status) }}
                  </span>
                </td>

                <td>
                  {{ company.usage?.users ?? 0 }}
                </td>

                <td>
                  {{ company.usage?.customers ?? 0 }}
                </td>

                <td>
                  {{ company.usage?.leads ?? 0 }}
                </td>

                <td>
                  {{ company.usage?.teams ?? 0 }}
                </td>

                <td class="whitespace-nowrap">
                  {{ formatDate(company.created_at) }}
                </td>

                <td>
                  <div class="flex justify-center">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline"
                      @click="openCompany(company.id)"
                    >
                      Görüntüle
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="companies.length === 0">
                <td colspan="9" class="py-12 text-center text-base-content/60">
                  Şirket bulunamadı.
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
          Toplam {{ pagination.total }} şirket
        </p>

        <div class="flex items-center gap-3">
          <button
            type="button"
            class="btn btn-sm"
            :disabled="!pagination.hasPreviousPage"
            @click="goToPreviousPage"
          >
            Önceki
          </button>

          <span class="text-sm">
            Sayfa {{ pagination.page }} /
            {{ pagination.totalPages }}
          </span>

          <button
            type="button"
            class="btn btn-sm"
            :disabled="!pagination.hasNextPage"
            @click="goToNextPage"
          >
            Sonraki
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
