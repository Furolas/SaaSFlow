<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "vue-toastification";

import teamService from "@/services/team.service";

const route = useRoute();
const router = useRouter();
const toast = useToast();

const loading = ref(true);
const saving = ref(false);

const form = reactive({
  name: "",
  description: "",
});

const fetchTeam = async () => {
  loading.value = true;

  try {
    const response = await teamService.getById(route.params.id);
    const team = response.data;

    form.name = team.name || "";
    form.description = team.description || "";
  } catch (error) {
    const message =
      error.response?.data?.message || "Takım bilgileri alınamadı.";

    toast.error(message);
    router.push("/teams");
  } finally {
    loading.value = false;
  }
};

const submit = async () => {
  if (saving.value) {
    return;
  }

  saving.value = true;

  try {
    await teamService.update(route.params.id, {
      name: form.name,
      description: form.description,
    });

    toast.success("Takım başarıyla güncellendi.");

    router.push("/teams");
  } catch (error) {
    const message = error.response?.data?.message || "Takım güncellenemedi.";

    toast.error(message);
  } finally {
    saving.value = false;
  }
};

const cancel = () => {
  router.push("/teams");
};

onMounted(() => {
  fetchTeam();
});
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">Takımı Düzenle</h1>

        <p class="mt-2 text-sm text-base-content/60">
          Takım bilgilerini güncelleyin.
        </p>
      </header>

      <div
        v-if="loading"
        class="rounded-xl border border-base-300 bg-base-100 p-6"
      >
        Takım bilgileri yükleniyor...
      </div>

      <div v-else class="rounded-xl border border-base-300 bg-base-100">
        <div class="border-b border-base-300 p-6">
          <h2 class="text-xl font-semibold">Takım Bilgileri</h2>

          <p class="mt-2 text-sm text-base-content/60">
            Takımın adını ve açıklamasını düzenleyin.
          </p>
        </div>

        <form class="space-y-6 p-6" @submit.prevent="submit">
          <div>
            <label class="label" for="team-name">
              <span class="label-text font-medium">
                Takım Adı
                <span class="text-error">*</span>
              </span>
            </label>

            <input
              id="team-name"
              v-model="form.name"
              type="text"
              class="input input-bordered w-full bg-base-100 text-base-content"
              placeholder="Örn. Satış Takımı"
              minlength="2"
              maxlength="100"
              required
            />
          </div>

          <div>
            <label class="label" for="team-description">
              <span class="label-text font-medium"> Açıklama </span>
            </label>

            <textarea
              id="team-description"
              v-model="form.description"
              class="textarea textarea-bordered min-h-32 w-full bg-base-100 text-base-content"
              placeholder="Takım hakkında kısa bir açıklama yazın..."
              maxlength="500"
            />

            <div class="mt-2 text-right text-xs text-base-content/50">
              {{ form.description.length }} / 500
            </div>
          </div>

          <div
            class="flex flex-col-reverse gap-3 border-t border-base-300 pt-6 sm:flex-row sm:justify-end"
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

              {{ saving ? "Güncelleniyor..." : "Değişiklikleri Kaydet" }}
            </button>
          </div>
        </form>
      </div>
    </section>
  </div>
</template>
