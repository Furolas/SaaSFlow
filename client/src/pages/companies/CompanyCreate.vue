<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ArrowLeft, Save, Building2 } from "lucide-vue-next";
import { useToast } from "vue-toastification";
import { createCompany } from "@/services/company.service";

const router = useRouter();
const toast = useToast();

const loading = ref(false);

const form = reactive({
  name: "",
  taxNumber: "",
  website: "",
  phone: "",
  email: "",
  industry: "",
  address: "",
  city: "",
  country: "Türkiye",
  description: "",
});

const errors = reactive({
  name: "",
});

const validate = () => {
  errors.name = "";

  if (!form.name.trim()) {
    errors.name = "Firma adı zorunludur";
    return false;
  }

  return true;
};

const submit = async () => {
  if (!validate()) {
    toast.error("Lütfen zorunlu alanları doldurun");
    return;
  }

  loading.value = true;

  try {
    console.log("CREATE COMPANY", { ...form });

    await createCompany(form);

    toast.success("Firma başarıyla oluşturuldu");

    router.push("/companies");
  } catch (error) {
    console.error(error);
    toast.error("Firma oluşturulamadı");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        

        <div class="flex items-center gap-3 mt-3">
          <div
            class="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center"
          >
            <Building2 :size="24" />
          </div>

          <div>
            <h1 class="text-3xl font-bold">Yeni Firma</h1>
            <p class="text-base-content/60">
              CRM sistemine yeni bir şirket ekleyin.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Form -->
    <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
      <div class="card-body space-y-6">
        <div>
          <h2 class="text-lg font-semibold">Genel Bilgiler</h2>
          <div class="divider my-2"></div>

          <div class="grid md:grid-cols-2 gap-5">
            <div>
              <label class="label">
                <span class="label-text font-medium">Firma Adı *</span>
              </label>
              <input
                v-model="form.name"
                type="text"
                class="input input-bordered w-full"
                :class="errors.name ? 'input-error' : ''"
                placeholder="OpenAI"
              />
              <p v-if="errors.name" class="text-error text-sm mt-1">
                {{ errors.name }}
              </p>
            </div>

            <div>
              <label class="label">
                <span class="label-text font-medium">Vergi No</span>
              </label>
              <input
                v-model="form.taxNumber"
                type="text"
                class="input input-bordered w-full"
                placeholder="1234567890"
              />
            </div>

            <div>
              <label class="label">
                <span class="label-text font-medium">Website</span>
              </label>
              <input
                v-model="form.website"
                type="url"
                class="input input-bordered w-full"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label class="label">
                <span class="label-text font-medium">Sektör</span>
              </label>
              <input
                v-model="form.industry"
                type="text"
                class="input input-bordered w-full"
                placeholder="Yapay Zeka"
              />
            </div>
          </div>
        </div>

        <div>
          <h2 class="text-lg font-semibold">İletişim</h2>
          <div class="divider my-2"></div>

          <div class="grid md:grid-cols-2 gap-5">
            <div>
              <label class="label">
                <span class="label-text font-medium">Telefon</span>
              </label>
              <input
                v-model="form.phone"
                type="tel"
                class="input input-bordered w-full"
                placeholder="+90 555 123 45 67"
              />
            </div>

            <div>
              <label class="label">
                <span class="label-text font-medium">Email</span>
              </label>
              <input
                v-model="form.email"
                type="email"
                class="input input-bordered w-full"
                placeholder="info@example.com"
              />
            </div>
          </div>
        </div>

        <div>
          <h2 class="text-lg font-semibold">Adres</h2>
          <div class="divider my-2"></div>

          <div class="grid md:grid-cols-2 gap-5">
            <div>
              <label class="label">
                <span class="label-text font-medium">Şehir</span>
              </label>
              <input
                v-model="form.city"
                type="text"
                class="input input-bordered w-full"
                placeholder="İstanbul"
              />
            </div>

            <div>
              <label class="label">
                <span class="label-text font-medium">Ülke</span>
              </label>
              <input
                v-model="form.country"
                type="text"
                class="input input-bordered w-full"
              />
            </div>
          </div>

          <div class="mt-5">
            <label class="label">
              <span class="label-text font-medium">Adres</span>
            </label>
            <textarea
              v-model="form.address"
              class="textarea textarea-bordered w-full min-h-[120px]"
              placeholder="Mahalle, cadde, sokak, bina no..."
            ></textarea>
          </div>
        </div>

        <div>
          <h2 class="text-lg font-semibold">Açıklama</h2>
          <div class="divider my-2"></div>

          <textarea
            v-model="form.description"
            class="textarea textarea-bordered w-full min-h-[140px]"
            placeholder="Şirket hakkında kısa açıklama..."
          ></textarea>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3 pt-4 border-t border-base-300">
          <button
            class="btn btn-outline rounded-xl"
            @click="router.push('/companies')"
          >
            İptal
          </button>

          <button
            class="btn btn-primary rounded-xl gap-2"
            :class="loading ? 'loading' : ''"
            :disabled="loading"
            @click="submit"
          >
            <Save v-if="!loading" :size="18" />
            {{ loading ? "Kaydediliyor..." : "Firma Oluştur" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
