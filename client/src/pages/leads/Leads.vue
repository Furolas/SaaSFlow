<script setup>
import { ref, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import { ArrowUp, ArrowDown, ArrowUpDown, Target } from "lucide-vue-next";
import userService from "@/services/user.service.js";
import PageHeader from "@/components/ui/PageHeader.vue";
import {
  getLeads,
  getLeadPipeline,
  getLeadSources,
  updateLead,
  deleteLead,
} from "@/services/lead.service";
import LeadPipeline from "@/components/leads/LeadPipeline.vue";
import LeadTable from "@/components/leads/LeadTable.vue";

const router = useRouter();

const view = ref("table");

const leads = ref([]);
const search = ref("");

const pipelineLeads = ref([]);

const currentPage = ref(1);
const limit = ref(10);

const totalPages = ref(1);
const totalLeads = ref(0);

const sort = ref("created_at");
const order = ref("desc");

const status = ref("");
const source = ref("");

const assignedTo = ref("");
const users = ref([]);

const sources = ref([]);
const loading = ref(false);

const loadLeads = async () => {
  loading.value = true;

  try {
    const response = await getLeads(
      currentPage.value,
      limit.value,
      search.value,
      sort.value,
      order.value,
      status.value,
      source.value,
      assignedTo.value,
    );

    leads.value = response.data;

    totalPages.value = response.pagination.totalPages;
    totalLeads.value = response.pagination.total;

    console.log("LEADS:", response);
  } catch (err) {
    console.error("Lead load error:", err);
  } finally {
    loading.value = false;
  }
};

const loadPipeline = async () => {
  try {
    pipelineLeads.value = await getLeadPipeline(
      search.value,
      status.value,
      source.value,
      assignedTo.value,
    );
  } catch (err) {
    console.error("Pipeline load error:", err);

    pipelineLeads.value = [];
  }
};

const refreshCurrentView = async () => {
  if (view.value === "pipeline") {
    await loadPipeline();
    return;
  }

  await loadLeads();
};

const loadSources = async () => {
  try {
    sources.value = await getLeadSources();
  } catch (err) {
    console.error(err);
  }
};

const loadUsers = async () => {
  try {
    const response = await userService.getAll();

    const userList = response?.data?.users ?? [];

    users.value = userList.filter((user) => user.status === "active");
  } catch (err) {
    console.error("Users load error:", err);

    users.value = [];
  }
};
onMounted(async () => {
  await Promise.all([loadLeads(), loadSources(), loadUsers()]);
});
const goToLead = (id) => {
  router.push(`/leads/${id}`);
};

const badgeClass = (status) => {
  switch (status) {
    case "new":
      return "badge-primary";

    case "contacted":
      return "badge-warning";

    case "proposal":
      return "badge-info";

    case "won":
      return "badge-success";

    case "lost":
      return "badge-error";

    default:
      return "badge-ghost";
  }
};

const badgeLabel = (status) => {
  switch (status) {
    case "new":
      return "Yeni";

    case "contacted":
      return "İletişime Geçildi";

    case "proposal":
      return "Teklif";

    case "won":
      return "Kazanıldı";

    case "lost":
      return "Kaybedildi";

    default:
      return status;
  }
};

const formatMoney = (value) => {
  return Number(value || 0).toLocaleString("tr-TR");
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("tr-TR");
};

const clearFilters = async () => {
  search.value = "";

  status.value = "";

  source.value = "";

  assignedTo.value = "";

  sort.value = "created_at";

  order.value = "desc";

  currentPage.value = 1;

  await loadLeads();
};

let searchTimeout;

watch(search, () => {
  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(async () => {
    currentPage.value = 1;

    await refreshCurrentView();
  }, 400);
});

watch(status, async () => {
  currentPage.value = 1;

  await refreshCurrentView();
});

watch(source, async () => {
  currentPage.value = 1;

  await refreshCurrentView();
});

watch(assignedTo, async (newValue) => {
  console.log("ASSIGNED TO:", newValue);

  currentPage.value = 1;

  await refreshCurrentView();
});

watch(limit, async () => {
  currentPage.value = 1;

  await loadLeads();
});

const changeSort = async (column) => {
  if (sort.value === column) {
    order.value = order.value === "asc" ? "desc" : "asc";
  } else {
    sort.value = column;
    order.value = "asc";
  }

  currentPage.value = 1;

  await loadLeads();
};

const nextPage = async () => {
  if (currentPage.value >= totalPages.value) return;

  currentPage.value++;

  await loadLeads();
};

const prevPage = async () => {
  if (currentPage.value <= 1) return;

  currentPage.value--;

  await loadLeads();
};

const changeView = async (nextView) => {
  view.value = nextView;

  if (nextView === "pipeline") {
    await loadPipeline();
  }
};

const moveLead = async ({ lead, status }) => {
  await updateLead(lead.id, {
    status,
  });

  await Promise.all([loadLeads(), loadPipeline()]);
};
</script>

<template>
  <div class="page-container">
    <!-- Header -->
    <PageHeader title="Potansiyel Müşteriler" :icon="Target">
      <template #actions>
        <div class="flex items-center gap-2">
          <div
            class="flex h-10 items-center rounded-xl border border-base-300/80 bg-base-100 p-1"
          >
            <button
              type="button"
              class="h-8 rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer"
              :class="
                view === 'table'
                  ? 'bg-primary text-primary-content'
                  : 'text-base-content/60 hover:bg-base-200'
              "
              @click="changeView('table')"
            >
              Liste
            </button>

            <button
              type="button"
              class="h-8 rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer"
              :class="
                view === 'pipeline'
                  ? 'bg-primary text-primary-content'
                  : 'text-base-content/60 hover:bg-base-200'
              "
              @click="changeView('pipeline')"
            >
              Pipeline
            </button>
          </div>

          <RouterLink
            to="/leads/create"
            class="btn btn-primary h-10 min-h-10 rounded-xl px-4 shadow-sm"
          >
            + Yeni Lead
          </RouterLink>
        </div>
      </template>
    </PageHeader>

    <div class="card bg-base-100 shadow-md border border-base-300 mt-6">
      <div class="card-body">
        <div class="flex flex-wrap gap-3">
          <!-- Arama -->

          <div class="relative flex-1 min-w-[300px]">
            <input
              v-model="search"
              type="text"
              placeholder="Kaynak veya notlarda ara..."
              class="input input-bordered input-lg w-full pl-12"
            />

            <span
              class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 text-xl"
            >
              🔍
            </span>
          </div>

          <!-- Durum -->

          <select
            v-model="status"
            class="select select-bordered select-lg w-52 cursor-pointer"
          >
            <option value="">Tüm Durumlar</option>

            <option value="new">Yeni</option>
            <option value="contacted">İletişime Geçildi</option>
            <option value="proposal">Teklif</option>
            <option value="won">Kazanıldı</option>
            <option value="lost">Kaybedildi</option>
          </select>

          <!-- Kaynak -->

          <select
            v-model="source"
            class="select select-bordered select-lg w-52 cursor-pointer"
          >
            <option value="">Tüm Kaynaklar</option>

            <option v-for="item in sources" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
          <!-- Sorumlu Çalışan -->

          <select
            v-model="assignedTo"
            class="select select-bordered select-lg w-52 cursor-pointer"
          >
            <option value="">Tüm Sorumlular</option>

            <option v-for="user in users" :key="user.id" :value="user.id">
              {{ user.full_name || user.email }}
            </option>
          </select>

          <button class="btn btn-outline btn-lg" @click="clearFilters">
            Temizle
          </button>
        </div>
      </div>
      <LeadTable
        v-if="view === 'table'"
        :leads="leads"
        :loading="loading"
        :sort="sort"
        :order="order"
        @sort="changeSort"
        @detail="goToLead"
      />

      <LeadPipeline v-else :leads="pipelineLeads" @move="moveLead" />
    </div>
  </div>
</template>
