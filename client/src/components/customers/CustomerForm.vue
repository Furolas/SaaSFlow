<script setup>
import { reactive, ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import {
  createCustomer,
  updateCustomer,
  getCustomer,
} from "@/services/customer.service";

const router = useRouter();
const route = useRoute();
import { showSuccess, showError } from "@/utils/toast";

const props = defineProps({
  mode: {
    type: String,
    default: "create",
  },
});

const loading = ref(false);

const form = reactive({
  id: null,
  full_name: "",
  email: "",
  phone: "",
  company_name: "",
  website: "",
  city: "",
  country: "Türkiye",
  tax_number: "",
  notes: "",
});

const errors = reactive({
  full_name: "",
  email: "",
});

onMounted(async () => {
  if (props.mode !== "edit") return;

  loading.value = true;

  try {
    const customer = await getCustomer(route.params.id);

    Object.assign(form, customer);
  } catch (err) {
    console.error(err);

    showError("Müşteri bilgileri alınamadı.");

    router.push("/customers");
  } finally {
    loading.value = false;
  }
});

const submit = async () => {
  errors.full_name = "";
  errors.email = "";

  if (!form.full_name.trim()) {
    errors.full_name = "Ad Soyad zorunludur.";
  }

  if (!form.email.trim()) {
    errors.email = "Email zorunludur.";
  }
  // Email formatı
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (form.email && !emailRegex.test(form.email)) {
    errors.email = "Geçerli bir email adresi giriniz.";
  }

  // Telefon formatı
  const phoneRegex = /^(\+90|0)?5\d{9}$/;

  if (form.phone && !phoneRegex.test(form.phone)) {
    showError("Geçerli bir telefon numarası giriniz.");
    return;
  }

  // Website kontrolü
  if (form.website) {
    try {
      new URL(form.website);
    } catch {
      showError("Geçerli bir website adresi giriniz.");
      return;
    }
  }
  if (errors.full_name || errors.email) {
    return;
  }

  loading.value = true;

  try {
    if (props.mode === "create") {
      await createCustomer(form);

      showSuccess("Müşteri başarıyla oluşturuldu.");
    } else {
      await updateCustomer(route.params.id, form);

      showSuccess("Müşteri başarıyla güncellendi.");
    }

    router.push("/customers");
  } catch (err) {
    console.error(err);

    showError(err.response?.data?.message || "İşlem başarısız.");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div class="card bg-base-100 border border-base-300 shadow-xl">
      <div class="card-body">
        <div class="flex items-center gap-3 mb-6">
          <div
            class="w-14 h-14 rounded-2xl bg-primary text-primary-content flex items-center justify-center text-2xl"
          >
            👤
          </div>

          <div>
            <h2 class="text-3xl font-bold">
              {{ mode === "create" ? "Yeni Müşteri" : "Müşteriyi Düzenle" }}
            </h2>

            <p class="text-base-content/60">
              CRM sisteminiz için müşteri bilgilerini yönetin.
            </p>
          </div>
        </div>

        <div class="divider"></div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Ad Soyad -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Ad Soyad </span>
            </label>

            <input
              v-model="form.full_name"
              class="input input-bordered"
              :class="{ 'input-error': errors.full_name }"
              placeholder="Ad Soyad"
            />
            <label v-if="errors.full_name" class="label">
              <span class="label-text-alt text-error">
                {{ errors.full_name }}
              </span>
            </label>
          </div>

          <!-- Email -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Email</span>
            </label>

            <input
              v-model="form.email"
              class="input input-bordered"
              :class="{ 'input-error': errors.email }"
              placeholder="Email"
            />
            <label v-if="errors.email" class="label">
              <span class="label-text-alt text-error">
                {{ errors.email }}
              </span>
            </label>
          </div>

          <!-- Telefon -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Telefon</span>
            </label>

            <input
              v-model="form.phone"
              class="input input-bordered"
              placeholder="0555 555 55 55"
            />
          </div>

          <!-- Firma -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Firma</span>
            </label>

            <input
              v-model="form.company_name"
              class="input input-bordered"
              placeholder="ABC Teknoloji"
            />
          </div>

          <!-- Website -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Website</span>
            </label>

            <input
              v-model="form.website"
              class="input input-bordered"
              placeholder="https://firma.com"
            />
          </div>

          <!-- Vergi No -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Vergi No</span>
            </label>

            <input
              v-model="form.tax_number"
              class="input input-bordered"
              placeholder="1234567890"
            />
          </div>

          <!-- Şehir -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Şehir</span>
            </label>

            <input
              v-model="form.city"
              class="input input-bordered"
              placeholder="İstanbul"
            />
          </div>

          <!-- Ülke -->

          <div class="form-control">
            <label class="label">
              <span class="label-text font-medium">Ülke</span>
            </label>

            <select v-model="form.country" class="select select-bordered">
              <option>Türkiye</option>
              <option>Almanya</option>
              <option>İngiltere</option>
              <option>Amerika</option>
            </select>
          </div>
        </div>

        <div class="mt-8">
          <label class="label">
            <span class="label-text font-medium"> Notlar </span>
          </label>

          <textarea
            rows="5"
            v-model="form.notes"
            class="textarea textarea-bordered w-full"
            placeholder="Müşteri hakkında notlar..."
          />
        </div>

        <div class="divider mt-8"></div>

        <div class="flex justify-end gap-3">
          <button class="btn btn-outline" @click="router.push('/customers')">
            İptal
          </button>

          <button
            class="btn btn-primary btn-wide"
            :disabled="loading"
            @click="submit"
          >
            <span
              v-if="loading"
              class="loading loading-spinner loading-sm"
            ></span>

            {{ mode === "create" ? "Kaydet" : "Güncelle" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
