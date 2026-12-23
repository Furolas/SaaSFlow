<script setup>
import { ref, onMounted, watch } from "vue";
import {
  getCustomers,
  deleteCustomer,
  getCustomerFilters,
} from "@/services/customer.service";
import { showSuccess, showError } from "@/utils/toast";
import { RouterLink } from "vue-router";
import ConfirmModal from "@/components/ui/ConfirmModal.vue";
import PageHeader from "@/components/ui/PageHeader.vue";
import {
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Search,
  Users,
} from "lucide-vue-next";
const search = ref("");

const customers = ref([]);

const currentPage = ref(1);
const limit = ref(10);

const totalPages = ref(1);
const totalCustomers = ref(0);

const sort = ref("created_at");
const order = ref("desc");

const lead = ref("");

const selectedCity = ref("");
const selectedCountry = ref("");

const cities = ref([]);
const countries = ref([]);

const showDeleteModal = ref(false);
const selectedCustomerId = ref(null);

const loadCustomers = async () => {
  try {
    const response = await getCustomers(
      currentPage.value,
      limit.value,
      search.value,
      sort.value,
      order.value,
      lead.value,
      selectedCity.value,
      selectedCountry.value,
    );

    customers.value = response.data;
    totalPages.value = response.pagination.totalPages;
    totalCustomers.value = response.pagination.total;
  } catch (err) {
    console.error(err);
  }
};
const loadFilters = async () => {
  try {
    const data = await getCustomerFilters();

    cities.value = data.cities;
    countries.value = data.countries;
  } catch (err) {
    console.error(err);
  }
};

onMounted(async () => {
  await loadCustomers();
  await loadFilters();
});

const openDeleteModal = (id) => {
  selectedCustomerId.value = id;
  showDeleteModal.value = true;
};
const nextPage = async () => {
  if (currentPage.value >= totalPages.value) return;

  currentPage.value++;

  await loadCustomers();
};

const prevPage = async () => {
  if (currentPage.value <= 1) return;

  currentPage.value--;

  await loadCustomers();
};

const removeCustomer = async () => {
  try {
    await deleteCustomer(selectedCustomerId.value);

    if (customers.value.length === 1 && currentPage.value > 1) {
      currentPage.value--;
    }

    await loadCustomers();

    showDeleteModal.value = false;
    selectedCustomerId.value = null;

    showSuccess("Müşteri başarıyla silindi.");
  } catch (err) {
    console.error(err);

    showError("Müşteri silinemedi.");
  }
};

const changeSort = async (column) => {
  if (sort.value === column) {
    order.value = order.value === "asc" ? "desc" : "asc";
  } else {
    sort.value = column;
    order.value = "asc";
  }

  currentPage.value = 1;

  await loadCustomers();
};

let searchTimeout;

watch(search, () => {
  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(async () => {
    currentPage.value = 1;
    await loadCustomers();
  }, 400);
});

watch(limit, async () => {
  currentPage.value = 1;
  await loadCustomers();
});

watch(lead, async () => {
  currentPage.value = 1;
  await loadCustomers();
});

watch([selectedCity, selectedCountry], async () => {
  currentPage.value = 1;
  await loadCustomers();
});

const clearFilters = async () => {
  search.value = "";
  lead.value = "";
  selectedCity.value = "";
  selectedCountry.value = "";

  sort.value = "created_at";
  order.value = "desc";

  currentPage.value = 1;

  await loadCustomers();
};
</script>

<template>
  <div class="page-container">
    <PageHeader title="Müşteriler" :icon="Users">
      <template #actions>
        <RouterLink
          to="/customers/create"
          class="btn btn-primary h-10 min-h-10 gap-2 rounded-xl px-4 shadow-sm"
        >
          <span class="text-lg leading-none">+</span>
          Yeni Müşteri
        </RouterLink>
      </template>
    </PageHeader>

    <!-- FILTERS -->
    <div
      class="flex flex-col xl:flex-row xl:items-center gap-3 p-3 bg-base-100 border border-base-300 rounded-xl shadow-sm mt-6"
    >
      <!-- Arama -->
      <label
        class="input input-bordered flex items-center gap-2 w-full xl:flex-1 bg-base-100"
      >
        <Search
          :size="17"
          :stroke-width="2"
          class="text-base-content/40 shrink-0"
        />

        <input
          v-model="search"
          type="text"
          class="grow"
          placeholder="İsim, e-posta veya telefon ile ara..."
        />
      </label>

      <!-- Lead -->
      <select
        v-model="lead"
        class="select select-bordered w-full xl:w-44 cursor-pointer bg-base-100"
      >
        <option value="">Tüm Leadler</option>
        <option value="has">Leadi Olan</option>
        <option value="none">Leadi Olmayan</option>
      </select>

      <!-- Şehir -->
      <select
        v-model="selectedCity"
        class="select select-bordered w-full xl:w-44 cursor-pointer bg-base-100"
      >
        <option value="">Tüm Şehirler</option>

        <option v-for="city in cities" :key="city" :value="city">
          {{ city }}
        </option>
      </select>

      <!-- Ülke -->
      <select
        v-model="selectedCountry"
        class="select select-bordered w-full xl:w-44 cursor-pointer bg-base-100"
      >
        <option value="">Tüm Ülkeler</option>

        <option v-for="country in countries" :key="country" :value="country">
          {{ country }}
        </option>
      </select>

      <!-- Temizle -->
      <button
        type="button"
        class="btn btn-outline h-10 min-h-10 px-4 rounded-lg"
        @click="clearFilters"
      >
        Temizle
      </button>
    </div>

    <!-- TABLE -->
    <div class="card bg-base-100 shadow-md border border-base-300">
      <div class="card-body p-0">
        <div class="overflow-x-auto">
          <table class="table table-zebra">
            <thead>
              <tr>
                <!-- Ad Soyad -->
                <th
                  class="cursor-pointer hover:text-primary transition"
                  @click="changeSort('full_name')"
                >
                  <div class="flex items-center gap-1">
                    Ad Soyad

                    <ArrowUpDown
                      v-if="sort !== 'full_name'"
                      class="w-4 h-4 opacity-40"
                    />

                    <ArrowUp
                      v-else-if="order === 'asc'"
                      class="w-4 h-4 text-primary"
                    />

                    <ArrowDown v-else class="w-4 h-4 text-primary" />
                  </div>
                </th>

                <!-- Email -->
                <th
                  class="cursor-pointer hover:text-primary transition"
                  @click="changeSort('email')"
                >
                  <div class="flex items-center gap-1">
                    Email

                    <ArrowUpDown
                      v-if="sort !== 'email'"
                      class="w-4 h-4 opacity-40"
                    />

                    <ArrowUp
                      v-else-if="order === 'asc'"
                      class="w-4 h-4 text-primary"
                    />

                    <ArrowDown v-else class="w-4 h-4 text-primary" />
                  </div>
                </th>

                <!-- Telefon -->
                <th
                  class="cursor-pointer hover:text-primary transition"
                  @click="changeSort('phone')"
                >
                  <div class="flex items-center gap-1">
                    Telefon

                    <ArrowUpDown
                      v-if="sort !== 'phone'"
                      class="w-4 h-4 opacity-40"
                    />

                    <ArrowUp
                      v-else-if="order === 'asc'"
                      class="w-4 h-4 text-primary"
                    />

                    <ArrowDown v-else class="w-4 h-4 text-primary" />
                  </div>
                </th>

                <!-- Şirket -->
                <th
                  class="cursor-pointer hover:text-primary transition"
                  @click="changeSort('company_name')"
                >
                  <div class="flex items-center gap-1">
                    Şirket

                    <ArrowUpDown
                      v-if="sort !== 'company_name'"
                      class="w-4 h-4 opacity-40"
                    />

                    <ArrowUp
                      v-else-if="order === 'asc'"
                      class="w-4 h-4 text-primary"
                    />

                    <ArrowDown v-else class="w-4 h-4 text-primary" />
                  </div>
                </th>

                <!-- Lead -->
                <th>Lead</th>

                <th class="w-52 text-center">İşlemler</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="customer in customers"
                :key="customer.id"
                class="hover"
              >
                <td>
                  <div class="font-semibold">
                    {{ customer.full_name }}
                  </div>
                </td>

                <td>
                  {{ customer.email }}
                </td>

                <td>
                  {{ customer.phone }}
                </td>

                <td>
                  {{ customer.company_name || "-" }}
                </td>

                <td>
                  <span class="badge badge-primary">
                    {{ customer.leads_count || 0 }}
                  </span>
                </td>

                <td class="w-52">
                  <div class="flex items-center justify-center gap-2">
                    <RouterLink
                      :to="`/customers/${customer.id}`"
                      class="btn btn-outline btn-sm"
                    >
                      Görüntüle
                    </RouterLink>

                    <RouterLink
                      :to="`/customers/${customer.id}/edit`"
                      class="btn btn-warning btn-sm"
                    >
                      Düzenle
                    </RouterLink>

                    <button
                      class="btn btn-error btn-sm"
                      @click="openDeleteModal(customer.id)"
                    >
                      Sil
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="customers.length === 0">
                <td colspan="6" class="text-center py-12 text-base-content/50">
                  Müşteri bulunamadı.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <div
      class="flex flex-col lg:flex-row items-center justify-between gap-4 px-6 py-5 border-t border-base-300 bg-base-100 rounded-b-2xl"
    >
      <!-- Sol taraf -->
      <div class="flex items-center gap-3">
        <span class="text-sm text-base-content/60">
          Toplam {{ totalCustomers }} müşteri
        </span>

        <select
          v-model="limit"
          class="select select-bordered select-sm w-24 cursor-pointer"
        >
          <option :value="10">10</option>
          <option :value="25">25</option>
          <option :value="50">50</option>
          <option :value="100">100</option>
        </select>
      </div>

      <!-- Sağ taraf -->
      <div class="join">
        <button
          class="join-item btn"
          :disabled="currentPage === 1"
          @click="prevPage"
        >
          ←
        </button>

        <button class="join-item btn btn-active">
          {{ currentPage }} / {{ totalPages }}
        </button>

        <button
          class="join-item btn"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          →
        </button>
      </div>
    </div>
    <ConfirmModal
      v-model:open="showDeleteModal"
      title="Müşteri silinsin mi?"
      description="Bu işlem geri alınamaz."
      @confirm="removeCustomer"
    />
  </div>
</template>
