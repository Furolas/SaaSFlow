<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import teamService from "@/services/team.service";

const router = useRouter();
const toast = useToast();

const loading = ref(false);

const form = reactive({
  name: "",
  description: "",
});

const submit = async () => {
  if (loading.value) return;

  loading.value = true;

  try {
    await teamService.create(form);

    toast.success("Takım başarıyla oluşturuldu.");

    router.push("/teams");
  } catch (error) {
    toast.error(error.response?.data?.message || "Takım oluşturulamadı.");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">Yeni Takım</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Şirketiniz için yeni bir takım oluşturun.
        </p>
      </header>

      <div class="rounded-xl border border-base-300 bg-base-100">
        <div class="border-b border-base-300 p-6">
          <h2 class="text-xl font-semibold">Takım Bilgileri</h2>

          <p class="mt-2 text-sm text-base-content/60">
            Takımın temel bilgilerini girin.
          </p>
        </div>

        <form class="space-y-6 p-6" @submit.prevent="submit">
          <div>
            <label class="label">
              <span class="label-text font-medium"> Takım Adı * </span>
            </label>

            <input
              v-model="form.name"
              type="text"
              class="input input-bordered w-full"
              placeholder="Örn. Satış Takımı"
              required
            />
          </div>

          <div>
            <label class="label">
              <span class="label-text font-medium"> Açıklama </span>
            </label>

            <textarea
              v-model="form.description"
              class="textarea textarea-bordered h-32 w-full"
              placeholder="Takım hakkında kısa açıklama..."
            />
          </div>

          <div class="flex justify-end gap-3 pt-4">
            <button type="button" class="btn btn-ghost" @click="router.back()">
              İptal
            </button>

            <button class="btn btn-primary" :disabled="loading">
              <span v-if="loading" class="loading loading-spinner loading-sm" />

              {{ loading ? "Oluşturuluyor..." : "Takımı Oluştur" }}
            </button>
          </div>
        </form>
      </div>
    </section>
  </div>
</template>
