<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { showSuccess, showError } from "@/utils/toast";
import userService from "@/services/user.service.js";

import { getLeadById, updateLead } from "@/services/lead.service";

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const saving = ref(false);
const users = ref([]);

const lead = ref(null);

const form = ref({
  status: "",
  source: "",
  estimated_value: "",
  expected_close_date: "",
  notes: "",
  assigned_to: "",
});

const loadLead = async () => {
  loading.value = true;

  try {
    lead.value = await getLeadById(route.params.id);

    form.value = {
      status: lead.value.status || "",
      source: lead.value.source || "",
      estimated_value: lead.value.estimated_value || "",
      expected_close_date: lead.value.expected_close_date || "",
      notes: lead.value.notes || "",
      assigned_to: lead.value.assigned_to || "",
    };
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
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
  await Promise.all([loadLead(), loadUsers()]);
});

const saveLead = async () => {
  try {
    loading.value = true;

    await updateLead(route.params.id, form.value);

    showSuccess("Potansiyel müşteri başarıyla güncellendi.");

    router.push(`/leads/${route.params.id}`);
  } catch (err) {
    console.error(err);

    showError(err.response?.data?.message || "Lead güncellenemedi.");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="p-8">
    <!-- Loading -->

    <div v-if="loading" class="flex justify-center py-24">
      <span class="loading loading-spinner loading-lg"></span>
    </div>

    <!-- Content -->

    <div v-else class="max-w-5xl mx-auto">
      <!-- Header -->

      <div class="mb-8">
        <h1 class="text-4xl font-bold">Lead Düzenle</h1>
      </div>

      <!-- Card -->

      <div class="card bg-base-100 shadow-xl border border-base-300">
        <div class="card-body">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Müşteri -->

            <div class="form-control">
              <label class="label">
                <span class="label-text font-medium"> Müşteri </span>
              </label>

              <input
                :value="lead?.customer?.full_name"
                readonly
                class="input input-bordered w-full"
              />
            </div>

            <!-- Durum -->

            <div class="form-control">
              <label class="label">
                <span class="label-text font-medium"> Durum </span>
              </label>

              <select
                v-model="form.status"
                class="select select-bordered w-full"
              >
                <option value="new">Yeni</option>
                <option value="contacted">İletişime Geçildi</option>
                <option value="proposal">Teklif</option>
                <option value="won">Kazanıldı</option>
                <option value="lost">Kaybedildi</option>
              </select>
            </div>

            <!-- Kaynak -->

            <div class="form-control">
              <label class="label">
                <span class="label-text font-medium"> Kaynak </span>
              </label>

              <input
                v-model="form.source"
                class="input input-bordered w-full"
              />
            </div>

            <!-- Tahmini Tutar -->

            <div class="form-control">
              <label class="label">
                <span class="label-text font-medium"> Tahmini Tutar </span>
              </label>

              <input
                v-model="form.estimated_value"
                type="number"
                class="input input-bordered w-full"
              />
            </div>

            <!-- Beklenen Kapanış -->

            <div class="form-control">
              <label class="label">
                <span class="label-text font-medium"> Beklenen Kapanış </span>
              </label>

              <input
                v-model="form.expected_close_date"
                type="date"
                class="input input-bordered w-full"
              />
            </div>

            <!-- Sorumlu Çalışan -->
            <div class="form-control">
              <label class="label">
                <span class="label-text font-medium"> Sorumlu Çalışan </span>
              </label>

              <select
                v-model="form.assigned_to"
                class="select select-bordered w-full"
              >
                <option value="">Sorumlu kişi yok</option>

                <option v-for="user in users" :key="user.id" :value="user.id">
                  {{ user.full_name || user.email }}
                </option>
              </select>
            </div>
          </div>

          <!-- Notlar -->

          <div class="form-control mt-6">
            <label class="label">
              <span class="label-text font-medium"> Notlar </span>
            </label>

            <textarea
              v-model="form.notes"
              rows="6"
              class="textarea textarea-bordered w-full"
              placeholder="Lead hakkında not ekleyebilirsin..."
            ></textarea>
          </div>

          <!-- Buttons -->

          <div class="divider mt-8 mb-6"></div>

          <div class="flex justify-end gap-3">
            <button class="btn btn-ghost" @click="router.back()">İptal</button>

            <button
              class="btn btn-primary min-w-32"
              @click="saveLead"
              :disabled="loading"
            >
              <span
                v-if="saving"
                class="loading loading-spinner loading-sm"
              ></span>

              <span v-else> Kaydet </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
