<script setup>
import { onMounted, ref } from "vue";
import { useToast } from "vue-toastification";
import { useAppStore } from "@/stores/app.js";

import platformService from "@/services/platform.service";

const toast = useToast();
const appStore = useAppStore();

const loading = ref(true);
const saving = ref(false);

const form = ref({
  site_name: "",
  support_email: "",
  default_currency: "TRY",
  default_timezone: "Europe/Istanbul",
  maintenance_mode: false,
  allow_new_registrations: true,
  invoice_prefix: "INV",
  invoice_due_days: 14,
});

const loadSettings = async () => {
  loading.value = true;

  try {
    const response = await platformService.getSettings();

    form.value = {
      site_name: response.data?.site_name || "",
      support_email: response.data?.support_email || "",
      default_currency: response.data?.default_currency || "TRY",
      default_timezone: response.data?.default_timezone || "Europe/Istanbul",
      maintenance_mode: response.data?.maintenance_mode ?? false,
      allow_new_registrations: response.data?.allow_new_registrations ?? true,
      invoice_prefix: response.data?.invoice_prefix || "INV",
      invoice_due_days: response.data?.invoice_due_days ?? 14,
    };
  } catch (error) {
    toast.error(error.response?.data?.message || "Sistem ayarları alınamadı.");
  } finally {
    loading.value = false;
  }
};

const saveSettings = async () => {
  saving.value = true;

  try {
    const response = await platformService.updateSettings({
      ...form.value,

      invoice_due_days: Number(form.value.invoice_due_days || 0),

      support_email: form.value.support_email?.trim() || null,

      site_name: form.value.site_name?.trim(),

      invoice_prefix: form.value.invoice_prefix?.trim(),

      default_timezone: form.value.default_timezone?.trim(),
    });

    appStore.setPlatformSettings(response.data);

    toast.success("Sistem ayarları güncellendi.");
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Sistem ayarları güncellenemedi.",
    );
  } finally {
    saving.value = false;
  }
};

onMounted(loadSettings);
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <div>
        <h1 class="text-3xl font-bold">Sistem Ayarları</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Platformun genel davranışlarını ve varsayılan ayarlarını yönetin.
        </p>
      </div>

      <div v-if="loading" class="flex min-h-64 items-center justify-center">
        <span class="loading loading-spinner loading-lg" />
      </div>

      <div v-else class="rounded-2xl border border-base-300 bg-base-100 p-6">
        <div class="grid gap-5 md:grid-cols-2">
          <label class="form-control">
            <div class="label">
              <span class="label-text font-medium"> Site Adı </span>
            </div>

            <input
              v-model="form.site_name"
              type="text"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <div class="label">
              <span class="label-text font-medium"> Destek E-postası </span>
            </div>

            <input
              v-model="form.support_email"
              type="email"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <div class="label">
              <span class="label-text font-medium">
                Varsayılan Para Birimi
              </span>
            </div>

            <select
              v-model="form.default_currency"
              class="select select-bordered w-full"
            >
              <option value="TRY">TRY</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <label class="form-control">
            <div class="label">
              <span class="label-text font-medium">
                Varsayılan Saat Dilimi
              </span>
            </div>

            <input
              v-model="form.default_timezone"
              type="text"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <div class="label">
              <span class="label-text font-medium"> Fatura Prefix </span>
            </div>

            <input
              v-model="form.invoice_prefix"
              type="text"
              class="input input-bordered w-full"
            />
          </label>

          <label class="form-control">
            <div class="label">
              <span class="label-text font-medium"> Fatura Vade Günü </span>
            </div>

            <input
              v-model.number="form.invoice_due_days"
              type="number"
              min="0"
              max="365"
              class="input input-bordered w-full"
            />
          </label>
        </div>

        <div class="mt-6 space-y-4">
          <label
            class="flex items-center justify-between rounded-xl border border-base-300 p-4"
          >
            <div>
              <div class="font-medium">Bakım Modu</div>

              <div class="mt-1 text-sm text-base-content/50">
                Platformu geçici olarak bakım moduna alın.
              </div>
            </div>

            <input
              v-model="form.maintenance_mode"
              type="checkbox"
              class="toggle toggle-primary"
            />
          </label>

          <label
            class="flex items-center justify-between rounded-xl border border-base-300 p-4"
          >
            <div>
              <div class="font-medium">Yeni Kayıtlara İzin Ver</div>

              <div class="mt-1 text-sm text-base-content/50">
                Yeni şirket ve hesap kayıtlarına izin verin.
              </div>
            </div>

            <input
              v-model="form.allow_new_registrations"
              type="checkbox"
              class="toggle toggle-primary"
            />
          </label>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            type="button"
            class="btn btn-primary"
            :disabled="saving"
            @click="saveSettings"
          >
            <span v-if="saving" class="loading loading-spinner loading-sm" />

            {{ saving ? "Kaydediliyor..." : "Ayarları Kaydet" }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
