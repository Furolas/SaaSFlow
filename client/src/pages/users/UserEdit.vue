<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import userService from "../../services/user.service.js";
import { useToast } from "vue-toastification";

const route = useRoute();
const router = useRouter();

const toast = useToast();

const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");

const form = reactive({
  full_name: "",
  phone: "",
  job_title: "",
  employee_no: "",
  role_code: "EMPLOYEE",
  timezone: "Europe/Istanbul",
  language: "tr",
});

const fetchUser = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await userService.getById(route.params.id);
    const user = response.data;

    form.full_name = user.full_name || "";
    form.phone = user.phone || "";
    form.job_title = user.job_title || "";
    form.employee_no = user.employee_no || "";
    form.role_code = user.role?.code || "EMPLOYEE";
    form.timezone = user.timezone || "Europe/Istanbul";
    form.language = user.language || "tr";
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || "Çalışan bilgileri alınamadı.";
  } finally {
    loading.value = false;
  }
};

const submit = async () => {
  saving.value = true;

  try {
    await userService.update(route.params.id, {
      full_name: form.full_name,
      phone: form.phone,
      job_title: form.job_title,
      employee_no: form.employee_no,
      role_code: form.role_code,
      timezone: form.timezone,
      language: form.language,
    });

    toast.success("Çalışan başarıyla güncellendi.");

    router.push("/users");
  } catch (error) {
    const message =
      error.response?.data?.message || "Çalışan güncellenemedi.";

    toast.error(message);
  } finally {
    saving.value = false;
  }
};

const cancel = () => {
  router.push("/users");
};

onMounted(() => {
  fetchUser();
});
</script>

<template>
  <section class="mx-auto max-w-5xl space-y-6">
    <header>
      <div class="flex items-center gap-2 text-sm text-base-content/50"></div>

      <h1 class="mt-3 text-3xl font-bold">Çalışan Düzenle</h1>

      <p class="mt-2 text-sm text-base-content/60">
        Çalışanın profil ve rol bilgilerini güncelleyin.
      </p>
    </header>

    <div
      v-if="loading"
      class="rounded-xl border border-base-300 bg-base-100 p-6"
    >
      Çalışan bilgileri yükleniyor...
    </div>

    <div v-else class="rounded-xl border border-base-300 bg-base-100">
      <div v-if="errorMessage" class="alert alert-error m-6 mb-0">
        {{ errorMessage }}
      </div>

      <form class="space-y-6" @submit.prevent="submit">
        <div class="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
          <div class="form-control">
            <label class="label" for="full_name">
              <span class="label-text font-medium"> Ad Soyad </span>
            </label>

            <input
              id="full_name"
              v-model="form.full_name"
              type="text"
              class="input input-bordered w-full"
              required
            />
          </div>

          <div class="form-control">
            <label class="label" for="phone">
              <span class="label-text font-medium"> Telefon </span>
            </label>

            <input
              id="phone"
              v-model="form.phone"
              type="tel"
              class="input input-bordered w-full"
            />
          </div>

          <div class="form-control">
            <label class="label" for="job_title">
              <span class="label-text font-medium"> Ünvan </span>
            </label>

            <input
              id="job_title"
              v-model="form.job_title"
              type="text"
              class="input input-bordered w-full"
            />
          </div>

          <div class="form-control">
            <label class="label" for="employee_no">
              <span class="label-text font-medium"> Personel Numarası </span>
            </label>

            <input
              id="employee_no"
              v-model="form.employee_no"
              type="text"
              class="input input-bordered w-full"
            />
          </div>

          <div class="form-control">
            <label class="label" for="role_code">
              <span class="label-text font-medium"> Rol </span>
            </label>

            <select
              id="role_code"
              v-model="form.role_code"
              class="select select-bordered w-full"
            >
              <option value="ADMIN">Yönetici</option>
              <option value="MANAGER">Takım Lideri</option>
              <option value="EMPLOYEE">Çalışan</option>
              <option value="VIEWER">Görüntüleyici</option>
            </select>
          </div>

          <div class="form-control">
            <label class="label" for="timezone">
              <span class="label-text font-medium"> Saat Dilimi </span>
            </label>

            <input
              id="timezone"
              v-model="form.timezone"
              type="text"
              class="input input-bordered w-full"
            />
          </div>
        </div>

        <div
          class="flex justify-end gap-3 border-t border-base-300 bg-base-200/30 px-6 py-4"
        >
          <button
            type="button"
            class="btn btn-ghost"
            :disabled="saving"
            @click="cancel"
          >
            İptal
          </button>

          <button type="submit" class="btn btn-primary" :disabled="saving">
            <span v-if="saving" class="loading loading-spinner loading-sm" />

            {{ saving ? "Kaydediliyor..." : "Değişiklikleri Kaydet" }}
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
