<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import userService from "../../../services/user.service.js";

const router = useRouter();
const toast = useToast();

const loading = ref(false);

const form = reactive({
  full_name: "",
  email: "",
  password: "",
  phone: "",
  job_title: "",
  employee_no: "",
  role_code: "EMPLOYEE",
});

const submit = async () => {
  loading.value = true;

  try {
    await userService.create({
      full_name: form.full_name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      job_title: form.job_title,
      employee_no: form.employee_no,
      role_code: form.role_code,
    });

    toast.success("Çalışan başarıyla oluşturuldu.");

    router.push("/users");
  } catch (error) {
    const message =
      error.response?.data?.message ||
      "Çalışan oluşturulurken bir hata oluştu.";

    toast.error(message);
  } finally {
    loading.value = false;
  }
};

const cancel = () => {
  router.push("/users");
};
</script>

<template>
  <form class="space-y-6" @submit.prevent="submit">
    <div class="rounded-xl border border-base-300 bg-base-100">
      <div class="border-b border-base-300 px-6 py-5">
        <h2 class="text-lg font-semibold">Çalışan Bilgileri</h2>

        <p class="mt-1 text-sm text-base-content/60">
          Çalışanın temel bilgilerini ve sistem rolünü belirleyin.
        </p>
      </div>

      <div class="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
        <div class="form-control">
          <label class="label" for="full_name">
            <span class="label-text font-medium">
              Ad Soyad
              <span class="text-error">*</span>
            </span>
          </label>

          <input
            id="full_name"
            v-model="form.full_name"
            type="text"
            class="input input-bordered w-full"
            placeholder="Örn. Ahmet Yılmaz"
            autocomplete="name"
            required
          />
        </div>

        <div class="form-control">
          <label class="label" for="email">
            <span class="label-text font-medium">
              E-posta
              <span class="text-error">*</span>
            </span>
          </label>

          <input
            id="email"
            v-model="form.email"
            type="email"
            class="input input-bordered w-full"
            placeholder="ornek@sirket.com"
            autocomplete="email"
            required
          />
        </div>

        <div class="form-control">
          <label class="label" for="password">
            <span class="label-text font-medium">
              Geçici Şifre
              <span class="text-error">*</span>
            </span>
          </label>

          <input
            id="password"
            v-model="form.password"
            type="password"
            class="input input-bordered w-full"
            placeholder="En az 8 karakter"
            autocomplete="new-password"
            minlength="8"
            required
          />

          <label class="label">
            <span class="label-text-alt text-base-content/50">
              Şifre en az 8 karakter olmalıdır.
            </span>
          </label>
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
            placeholder="0555 555 55 55"
            autocomplete="tel"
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
            placeholder="Örn. Satış Uzmanı"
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
            placeholder="Örn. PRS-001"
          />
        </div>

        <div class="form-control md:col-span-2">
          <label class="label" for="role_code">
            <span class="label-text font-medium">
              Çalışan Rolü
              <span class="text-error">*</span>
            </span>
          </label>

          <select
            id="role_code"
            v-model="form.role_code"
            class="select select-bordered w-full cursor-pointer"
            required
          >
            <option value="ADMIN">Admin — Yönetici</option>

            <option value="MANAGER">Yönetici — Takım Lideri</option>

            <option value="EMPLOYEE">Çalışan — Standart çalışan</option>

            <option value="VIEWER">Görüntüleyici — Sadece görüntüleme</option>
          </select>
        </div>
      </div>

      <div
        class="flex flex-col-reverse gap-3 border-t border-base-300 bg-base-200/30 px-6 py-4 sm:flex-row sm:justify-end"
      >
        <button
          type="button"
          class="btn btn-ghost"
          :disabled="loading"
          @click="cancel"
        >
          İptal
        </button>

        <button type="submit" class="btn btn-primary" :disabled="loading">
          <span v-if="loading" class="loading loading-spinner loading-sm" />

          {{ loading ? "Çalışan oluşturuluyor..." : "Çalışan Oluştur" }}
        </button>
      </div>
    </div>
  </form>
</template>
