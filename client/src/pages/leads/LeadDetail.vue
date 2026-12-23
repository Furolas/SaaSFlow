<script setup>
import { ref, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";
import ConfirmModal from "@/components/ui/ConfirmModal.vue";

import {
  getLeadById,
  deleteLead,
  getLeadActivities,
  createLeadActivity,
} from "@/services/lead.service";
const router = useRouter();
const route = useRoute();
const toast = useToast();
const lead = ref(null);
const loading = ref(false);
const showDeleteModal = ref(false);
const activities = ref([]);
const activitiesLoading = ref(false);
const showActivityModal = ref(false);
const activitySaving = ref(false);

const activityForm = ref({
  type: "call",
  description: "",
});

const loadLead = async () => {
  loading.value = true;

  try {
    lead.value = await getLeadById(route.params.id);

    console.log("LEAD DETAIL:", lead.value);
  } catch (err) {
    console.error("Lead detail error:", err);
  } finally {
    loading.value = false;
  }
};

const saveActivity = async () => {
  if (!activityForm.value.description.trim()) {
    toast.error("Açıklama zorunludur.");
    return;
  }

  activitySaving.value = true;

  try {
    await createLeadActivity(route.params.id, {
      type: activityForm.value.type,
      description: activityForm.value.description.trim(),
    });

    toast.success("Aktivite başarıyla eklendi.");

    showActivityModal.value = false;

    activityForm.value = {
      type: "call",
      description: "",
    };

    await loadActivities();
  } catch (err) {
    console.error("Activity create error:", err);

    toast.error("Aktivite eklenemedi.");
  } finally {
    activitySaving.value = false;
  }
};

const formatActivityDateTime = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const loadActivities = async () => {
  activitiesLoading.value = true;

  try {
    activities.value = await getLeadActivities(route.params.id);

    console.log("LEAD ACTIVITIES:", activities.value);
  } catch (err) {
    console.error("Lead activities error:", err);

    activities.value = [];
  } finally {
    activitiesLoading.value = false;
  }
};
onMounted(async () => {
  await Promise.all([loadLead(), loadActivities()]);
});

watch(
  () => route.params.id,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      loadLead();
      loadActivities();
    }
  },
);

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

const activityTitle = (activity) => {
  if (activity.type === "status") {
    return "Durum değiştirildi";
  }

  return activity.title || activity.type || "Aktivite";
};

const activityDescription = (activity) => {
  if (activity.type === "status" && activity.description) {
    const [oldStatus, newStatus] = activity.description
      .split("→")
      .map((item) => item.trim());

    if (oldStatus && newStatus) {
      return `${badgeLabel(oldStatus)} → ${badgeLabel(newStatus)}`;
    }
  }

  if (activity.type === "estimated_value" && activity.description) {
    const [oldValue, newValue] = activity.description
      .split("→")
      .map((item) => item.trim());

    if (oldValue && newValue) {
      return `₺${Number(oldValue).toLocaleString("tr-TR")} → ₺${Number(
        newValue,
      ).toLocaleString("tr-TR")}`;
    }
  }

  if (activity.type === "expected_close_date" && activity.description) {
    const [oldDate, newDate] = activity.description
      .split("→")
      .map((item) => item.trim());

    const formatActivityDate = (value) => {
      if (!value || value === "-") return "-";

      const [year, month, day] = value.split("-");

      return `${day}.${month}.${year}`;
    };

    return `${formatActivityDate(oldDate)} → ${formatActivityDate(newDate)}`;
  }

  return activity.description || "";
};

const activityIcon = (type) => {
  switch (type) {
    case "status":
      return "🔄";

    case "estimated_value":
      return "💰";

    case "source":
      return "🔗";

    case "expected_close_date":
      return "📅";

    case "notes":
      return "📝";

    case "assignee":
      return "👤";

    case "call":
      return "📞";

    case "email":
      return "📧";

    case "meeting":
      return "🤝";

    case "note":
      return "📝";

    default:
      return "•";
  }
};

const activityDotClass = (type) => {
  switch (type) {
    case "status":
      return "bg-primary";

    case "estimated_value":
      return "bg-success";

    case "source":
      return "bg-info";

    case "expected_close_date":
      return "bg-warning";

    case "notes":
      return "bg-secondary";

    case "assignee":
      return "bg-accent";

    case "call":
      return "bg-info";

    case "email":
      return "bg-primary";

    case "meeting":
      return "bg-success";

    case "note":
      return "bg-secondary";

    default:
      return "bg-base-content/40";
  }
};
const openDeleteModal = () => {
  showDeleteModal.value = true;
};
const removeLead = async () => {
  loading.value = true;

  try {
    await deleteLead(route.params.id);

    showDeleteModal.value = false;

    toast.success("Potansiyel müşteri başarıyla silindi.");

    router.push("/leads");
  } catch (err) {
    console.error(err);

    toast.error("Potansiyel müşteri silinemedi.");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="p-8">
    <!-- Loading -->

    <div v-if="loading" class="flex justify-center py-20">
      <span class="loading loading-spinner loading-lg"></span>
    </div>

    <!-- Detail -->

    <div v-else-if="lead" class="space-y-6">
      <div>
        <h1 class="text-4xl font-bold">Lead Detayı</h1>

        <p class="text-base-content/60 mt-2">
          Lead bilgilerini görüntüleyebilirsin.
        </p>
      </div>

      <div class="grid grid-cols-12 gap-6">
        <!-- SOL TARAF -->
        <div class="col-span-12 lg:col-span-8 space-y-6">
          <!-- Müşteri Bilgileri -->
          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <h2 class="card-title mb-4">👤 Müşteri Bilgileri</h2>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <p class="text-sm text-base-content/60">Ad Soyad</p>
                  <p class="font-semibold text-lg">
                    {{ lead.customer?.full_name || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-sm text-base-content/60">Firma</p>
                  <p>
                    {{ lead.customer?.company_name || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-sm text-base-content/60">Telefon</p>
                  <p>
                    {{ lead.customer?.phone || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-sm text-base-content/60">Mail</p>
                  <p>
                    {{ lead.customer?.email || "-" }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Lead Bilgileri -->
          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <h2 class="card-title mb-4">📌 Lead Bilgileri</h2>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <p class="text-sm text-base-content/60">Durum</p>

                  <div class="badge" :class="badgeClass(lead.status)">
                    {{ badgeLabel(lead.status) }}
                  </div>
                </div>

                <div>
                  <p class="text-sm text-base-content/60">Kaynak</p>

                  <p>
                    {{ lead.source || "-" }}
                  </p>
                </div>

                <div>
                  <p class="text-sm text-base-content/60">Tahmini Tutar</p>

                  <p class="font-semibold text-primary text-lg">
                    ₺{{
                      Number(lead.estimated_value || 0).toLocaleString("tr-TR")
                    }}
                  </p>
                </div>

                <div>
                  <p class="text-sm text-base-content/60">Beklenen Kapanış</p>

                  <p>
                    {{ lead.expected_close_date || "-" }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-base-content/60">Sorumlu Çalışan</p>

                  <p class="font-semibold">
                    {{
                      lead.assignee?.full_name ||
                      lead.assignee?.email ||
                      "Sorumlu kişi yok"
                    }}
                  </p>
                </div>

                <div class="md:col-span-2">
                  <p class="text-sm text-base-content/60">Notlar</p>

                  <div class="bg-base-200 rounded-xl p-4 mt-2 min-h-[80px]">
                    {{ lead.notes || "Not bulunmuyor." }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Aktivite Geçmişi -->
          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <div class="flex items-center justify-between mb-4">
                <h2 class="card-title">🕘 Aktivite Geçmişi</h2>

                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  @click="showActivityModal = true"
                >
                  + Aktivite Ekle
                </button>
              </div>

              <div v-if="activitiesLoading" class="flex justify-center py-8">
                <span class="loading loading-spinner loading-md"></span>
              </div>

              <div
                v-else-if="activities.length === 0"
                class="text-sm text-base-content/50 py-6 text-center"
              >
                Bu lead için henüz aktivite bulunmuyor.
              </div>

              <div v-else class="space-y-5">
                <div
                  v-for="activity in activities"
                  :key="activity.id"
                  class="relative border-l-2 border-base-300 pl-5"
                >
                  <div
                    class="absolute -left-[7px] top-1 h-3 w-3 rounded-full"
                    :class="activityDotClass(activity.type)"
                  ></div>

                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <p class="font-semibold flex items-center gap-2">
                        <span>{{ activityIcon(activity.type) }}</span>

                        <span>
                          {{ activityTitle(activity) }}
                        </span>
                      </p>

                      <p
                        v-if="activityDescription(activity)"
                        class="mt-1 text-sm text-base-content/70"
                      >
                        {{ activityDescription(activity) }}
                      </p>

                      <p
                        v-if="activity.creator"
                        class="mt-2 text-xs text-base-content/50"
                      >
                        {{
                          activity.creator.full_name || activity.creator.email
                        }}
                        tarafından
                      </p>
                    </div>

                    <span
                      class="text-xs text-base-content/40 whitespace-nowrap"
                    >
                      {{ formatActivityDateTime(activity.created_at) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- SAĞ TARAF -->
        <div class="col-span-12 lg:col-span-4 space-y-6">
          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <h2 class="card-title">📊 Lead Özeti</h2>

              <div class="stats stats-vertical shadow mt-3">
                <div class="stat">
                  <div class="stat-title">Durum</div>

                  <div class="stat-value text-lg">
                    <div class="badge" :class="badgeClass(lead.status)">
                      {{ badgeLabel(lead.status) }}
                    </div>
                  </div>
                </div>

                <div class="stat">
                  <div class="stat-title">Tahmini Tutar</div>

                  <div class="stat-value text-primary text-2xl">
                    ₺{{
                      Number(lead.estimated_value || 0).toLocaleString("tr-TR")
                    }}
                  </div>
                </div>

                <div class="stat">
                  <div class="stat-title">Beklenen Tarih</div>

                  <div class="stat-value text-lg">
                    {{ lead.expected_close_date || "-" }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Hızlı İşlemler -->

          <div class="card bg-base-100 shadow-xl">
            <div class="card-body">
              <h2 class="card-title">⚡ Hızlı İşlemler</h2>

              <div class="flex flex-col gap-3 mt-4">
                <RouterLink
                  :to="`/leads/${lead.id}/edit`"
                  class="btn btn-primary w-full"
                >
                  Düzenle
                </RouterLink>

                <button class="btn btn-error w-full" @click="openDeleteModal">
                  Sil
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not Found -->

    <div v-else class="text-center py-20 text-base-content/50">
      Lead bulunamadı.
    </div>

    <!-- Aktivite Ekle Modal -->
    <div
      v-if="showActivityModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div class="card bg-base-100 shadow-2xl w-full max-w-lg">
        <div class="card-body">
          <div class="flex items-center justify-between">
            <h2 class="card-title">Aktivite Ekle</h2>

            <button
              type="button"
              class="btn btn-sm btn-circle btn-ghost"
              @click="showActivityModal = false"
            >
              ✕
            </button>
          </div>

          <div class="mt-4">
            <label class="label">
              <span class="label-text font-medium">Aktivite Türü</span>
            </label>

            <select
              v-model="activityForm.type"
              class="select select-bordered w-full"
            >
              <option value="call">📞 Telefon Görüşmesi</option>
              <option value="email">📧 E-posta</option>
              <option value="meeting">🤝 Toplantı</option>
              <option value="note">📝 Not</option>
            </select>
          </div>

          <div class="mt-4">
            <label class="label">
              <span class="label-text font-medium">Açıklama</span>
            </label>

            <textarea
              v-model="activityForm.description"
              class="textarea textarea-bordered w-full min-h-32"
              placeholder="Aktivite hakkında açıklama yaz..."
            ></textarea>
          </div>

          <div class="card-actions justify-end mt-6">
            <button
              type="button"
              class="btn btn-ghost"
              @click="showActivityModal = false"
            >
              İptal
            </button>

            <button
              type="button"
              class="btn btn-primary"
              :disabled="activitySaving"
              @click="saveActivity"
            >
              <span
                v-if="activitySaving"
                class="loading loading-spinner loading-sm"
              ></span>

              {{ activitySaving ? "Kaydediliyor..." : "Aktiviteyi Kaydet" }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <ConfirmModal
      v-model:open="showDeleteModal"
      title="Lead silinsin mi?"
      description="Bu işlem geri alınamaz."
      @confirm="removeLead"
    />
  </div>
</template>
