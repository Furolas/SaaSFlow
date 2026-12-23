<script setup>
import { ref, onMounted, computed, watch } from "vue";
import { MoreVertical, Building2 } from "lucide-vue-next";
import { getCompanies } from "@/services/company.service";

const selectedCompanies = ref([]);
const companies = ref([]);
const currentPage = ref(1);
const loading = ref(false);

const props = defineProps({
  search: {
    type: String,
    default: "",
  },

  status: {
    type: String,
    default: "",
  },

  pageSize: {
    type: Number,
    default: 10,
  },
});

const loadCompanies = async () => {
  try {
    loading.value = true;

    companies.value = await getCompanies();
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const filteredCompanies = computed(() => {
  let result = [...companies.value];

  // Search
  if (props.search.trim()) {
    const query = props.search.toLocaleLowerCase("tr-TR").trim();

    result = result.filter((company) => {
      return (
        company.name?.toLocaleLowerCase("tr-TR").includes(query) ||
        company.owner?.toLocaleLowerCase("tr-TR").includes(query) ||
        company.email?.toLocaleLowerCase("tr-TR").includes(query) ||
        company.phone?.toLocaleLowerCase("tr-TR").includes(query)
      );
    });
  }

  // Aktif
  if (props.status === "active") {
    result = result.filter((company) => {
      return (
        company.active === true ||
        company.active === 1 ||
        company.active === "true"
      );
    });
  }

  // Pasif
  if (props.status === "inactive") {
    result = result.filter((company) => {
      return (
        company.active === false ||
        company.active === 0 ||
        company.active === "false" ||
        company.active == null
      );
    });
  }

  return result;
});

const totalPages = computed(() => {
  return Math.max(
    1,
    Math.ceil(filteredCompanies.value.length / props.pageSize),
  );
});

const paginatedCompanies = computed(() => {
  const start = (currentPage.value - 1) * props.pageSize;
  const end = start + props.pageSize;

  return filteredCompanies.value.slice(start, end);
});

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

watch(
  () => [props.search, props.status, props.pageSize],
  () => {
    currentPage.value = 1;
  },
);

watch(totalPages, (newTotalPages) => {
  if (currentPage.value > newTotalPages) {
    currentPage.value = newTotalPages;
  }
});

onMounted(loadCompanies);

const isSelected = (id) => {
  return selectedCompanies.value.includes(id);
};

const toggleCompany = (id) => {
  if (isSelected(id)) {
    selectedCompanies.value = selectedCompanies.value.filter(
      (item) => item !== id,
    );
  } else {
    selectedCompanies.value.push(id);
  }
};

const toggleAll = () => {
  const visibleIds = paginatedCompanies.value.map((company) => company.id);

  const allSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedCompanies.value.includes(id));

  if (allSelected) {
    selectedCompanies.value = selectedCompanies.value.filter(
      (id) => !visibleIds.includes(id),
    );
  } else {
    selectedCompanies.value = [
      ...new Set([...selectedCompanies.value, ...visibleIds]),
    ];
  }
};
</script>

<template>
  <div
    class="overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 shadow-sm"
  >
    <!-- Loading -->
    <div
      v-if="loading"
      class="flex min-h-64 flex-col items-center justify-center gap-3"
    >
      <span class="loading loading-spinner loading-md text-primary"></span>

      <p class="text-sm text-base-content/50">Firmalar yükleniyor...</p>
    </div>

    <!-- Empty -->
    <div
      v-else-if="filteredCompanies.length === 0"
      class="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div
        class="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"
      >
        <Building2 class="h-6 w-6" />
      </div>

      <h3 class="mt-4 text-base font-semibold">Firma bulunamadı</h3>

      <p class="mt-1 max-w-md text-sm leading-6 text-base-content/50">
        Arama veya filtre kriterlerine uygun firma bulunamadı.
      </p>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table class="table">
        <thead class="bg-base-200/40">
          <tr class="text-xs uppercase tracking-wide text-base-content/45">
            <th class="w-12 px-5">
              <input
                type="checkbox"
                class="checkbox checkbox-sm"
                :checked="
                  paginatedCompanies.length > 0 &&
                  paginatedCompanies.every((company) =>
                    selectedCompanies.includes(company.id),
                  )
                "
                @change="toggleAll"
              />
            </th>

            <th>Firma</th>
            <th>Yetkili</th>
            <th>Telefon</th>
            <th>E-posta</th>
            <th>Durum</th>
            <th class="w-14"></th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="company in paginatedCompanies"
            :key="company.id"
            class="border-base-300/60 transition-colors duration-150 hover:bg-base-200/35"
            :class="isSelected(company.id) ? 'bg-primary/5' : ''"
          >
            <!-- Select -->
            <td class="px-5">
              <input
                type="checkbox"
                class="checkbox checkbox-sm"
                :checked="isSelected(company.id)"
                @change="toggleCompany(company.id)"
              />
            </td>

            <!-- Firma -->
            <td>
              <div class="flex items-center gap-3">
                <div
                  class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary ring-1 ring-primary/10"
                >
                  {{ company.name?.charAt(0)?.toUpperCase() || "?" }}
                </div>

                <div class="min-w-0">
                  <div class="font-semibold text-base-content">
                    {{ company.name || "-" }}
                  </div>

                  <div
                    class="mt-0.5 max-w-[260px] truncate text-xs text-base-content/45"
                  >
                    {{ company.description || "Açıklama bulunmuyor" }}
                  </div>
                </div>
              </div>
            </td>

            <!-- Yetkili -->
            <td class="text-sm text-base-content/65">
              {{ company.owner || "-" }}
            </td>

            <!-- Telefon -->
            <td class="text-sm text-base-content/65">
              {{ company.phone || "-" }}
            </td>

            <!-- Email -->
            <td class="text-sm text-base-content/65">
              {{ company.email || "-" }}
            </td>

            <!-- Durum -->
            <td>
              <span
                v-if="
                  company.active === true ||
                  company.active === 1 ||
                  company.active === 'true'
                "
                class="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success"
              >
                <span class="h-1.5 w-1.5 rounded-full bg-success"></span>

                Aktif
              </span>

              <span
                v-else
                class="inline-flex items-center gap-1.5 rounded-full border border-error/25 bg-error/10 px-2.5 py-1 text-xs font-semibold text-error"
              >
                <span class="h-1.5 w-1.5 rounded-full bg-error"></span>

                Pasif
              </span>
            </td>

            <!-- Actions -->
            <td>
              <div class="dropdown dropdown-end">
                <button
                  type="button"
                  tabindex="0"
                  class="btn btn-ghost btn-sm btn-square rounded-xl hover:bg-base-200"
                  @click.stop
                >
                  <MoreVertical :size="18" />
                </button>

                <ul
                  tabindex="0"
                  @click.stop
                  class="menu dropdown-content z-[20] mt-2 w-44 rounded-xl border border-base-300/80 bg-base-100 p-2 shadow-xl"
                >
                  <li>
                    <a class="rounded-lg"> Detay </a>
                  </li>

                  <li>
                    <a class="rounded-lg"> Düzenle </a>
                  </li>

                  <div class="my-1 h-px bg-base-300/70"></div>

                  <li>
                    <a class="rounded-lg text-error hover:bg-error/10"> Sil </a>
                  </li>
                </ul>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div
      v-if="filteredCompanies.length > 0"
      class="flex flex-col gap-3 border-t border-base-300/70 bg-base-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p class="text-sm text-base-content/50">
        Toplam
        <span class="font-semibold text-base-content">
          {{ filteredCompanies.length }}
        </span>
        firma · Sayfa
        <span class="font-semibold text-base-content">
          {{ currentPage }}
        </span>
        /
        {{ totalPages }}
      </p>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-sm btn-outline rounded-xl border-base-300"
          :disabled="currentPage === 1"
          @click="prevPage"
        >
          Önceki
        </button>

        <div
          class="flex h-8 min-w-8 items-center justify-center rounded-lg bg-primary px-2 text-sm font-semibold text-primary-content"
        >
          {{ currentPage }}
        </div>

        <button
          type="button"
          class="btn btn-sm btn-outline rounded-xl border-base-300"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          Sonraki
        </button>
      </div>
    </div>
  </div>
</template>
