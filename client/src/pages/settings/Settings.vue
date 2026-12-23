<script setup>
import { onMounted, reactive } from "vue";
import { useCompanyStore } from "@/stores/company";
import BaseSelect from "@/components/ui/BaseSelect.vue";

const companyStore = useCompanyStore();

const form = reactive({
  name: "",
  email: "",
  phone: "",
  website: "",
  tax_number: "",
  address: "",
  city: "",
  country: "",
  currency: "TRY",
  timezone: "Europe/Istanbul",
});

onMounted(async () => {
  await companyStore.loadCompany();

  if (companyStore.company) {
    Object.assign(form, companyStore.company);
  }
});

const saveCompany = async () => {
  await companyStore.updateCompany(form);
};
</script>

<template>
  <div class="min-h-screen bg-base-200 py-10">
    <div class="max-w-7xl mx-auto px-6">
      <!-- Başlık -->

      <div class="mb-8">
        <h1 class="text-4xl font-bold">Şirket Ayarları</h1> 
      </div>

      <div class="grid lg:grid-cols-[360px_1fr] gap-6">
        <!-- SOL PANEL -->

        <div
          class="card bg-base-100 border border-base-300 shadow-xl hover:shadow-2xl transition-all duration-300"
        >
          <div class="card-body items-center">
            <div class="avatar">
              <div
                class="w-32 rounded-full bg-primary text-primary-content ring ring-primary ring-offset-base-100 ring-offset-2 flex items-center justify-center"
              >
                <span class="text-5xl font-bold">
                  {{ form.name?.charAt(0) || "C" }}
                </span>
              </div>
            </div>

            <h2 class="text-xl font-bold mt-4">
              {{ form.name || "Şirket İsmi" }}
            </h2>

            <p class="text-base-content/60 text-sm">CRM Yönetim Paneli</p>

            <button class="btn btn-outline btn-sm mt-4" disabled>
              Logo Değiştir
            </button>

            <div class="divider"></div>

            <div class="w-full space-y-5">
              <div class="form-control">
                <label class="label">
                  <span class="label-text font-medium"> Şirket Adı </span>
                </label>

                <input
                  v-model="form.name"
                  class="input input-bordered w-full"
                />
              </div>

              <div class="form-control">
                <label class="label">
                  <span class="label-text font-medium"> Email </span>
                </label>

                <input
                  v-model="form.email"
                  class="input input-bordered w-full"
                />
              </div>

              <div class="form-control">
                <label class="label">
                  <span class="label-text font-medium"> Telefon </span>
                </label>

                <input
                  v-model="form.phone"
                  class="input input-bordered w-full"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- SAĞ TARAF -->

        <div class="space-y-6">
          <!-- İLETİŞİM -->

          <div
            class="card bg-base-100 border border-base-300 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <div class="card-body">
              <h2
                class="text-lg font-semibold border-l-4 border-primary pl-3 mb-5"
              >
                İletişim Bilgileri
              </h2>

              <div class="grid md:grid-cols-2 gap-5">
                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium"> Website </span>
                  </label>

                  <input
                    v-model="form.website"
                    class="input input-bordered w-full"
                  />
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium"> Vergi No </span>
                  </label>

                  <input
                    v-model="form.tax_number"
                    class="input input-bordered w-full"
                  />
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium"> Şehir </span>
                  </label>

                  <input
                    v-model="form.city"
                    class="input input-bordered w-full"
                  />
                </div>

                <div class="form-control">
                  <label class="label">
                    <span class="label-text font-medium"> Ülke </span>
                  </label>

                  <input
                    v-model="form.country"
                    class="input input-bordered w-full"
                  />
                </div>

                <div class="md:col-span-2">
                  <label class="label">
                    <span class="label-text font-medium"> Adres </span>
                  </label>

                  <textarea
                    v-model="form.address"
                    class="textarea textarea-bordered h-40 w-full"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- SİSTEM -->

          <div
            class="card bg-base-100 border border-base-300 shadow-xl hover:shadow-2xl transition-all duration-300"
          >
            <div class="card-body">
              <h2
                class="text-lg font-semibold border-l-4 border-primary pl-3 mb-5"
              >
                Sistem Ayarları
              </h2>

              <div class="grid md:grid-cols-2 gap-5">
                <BaseSelect
                  v-model="form.currency"
                  label="Para Birimi"
                  :options="[
                    {
                      label: '🇹🇷 Türk Lirası (TRY)',
                      value: 'TRY',
                    },
                    {
                      label: '🇺🇸 US Dollar (USD)',
                      value: 'USD',
                    },
                    {
                      label: '🇪🇺 Euro (EUR)',
                      value: 'EUR',
                    },
                  ]"
                />

                <BaseSelect
                  v-model="form.timezone"
                  label="Saat Dilimi"
                  :options="[
                    {
                      label: '🇹🇷 Türkiye (GMT+3)',
                      value: 'Europe/Istanbul',
                    },
                    {
                      label: '🌍 UTC',
                      value: 'UTC',
                    },
                  ]"
                />
              </div>

              <div class="flex justify-end mt-8">
                <button
                  class="btn btn-primary btn-wide shadow-lg hover:scale-105 transition-all duration-300"
                  @click="saveCompany"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
