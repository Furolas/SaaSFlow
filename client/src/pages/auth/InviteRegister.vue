<script setup>
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import invitationService from "@/services/invitation.service";

const route = useRoute();
const router = useRouter();

const token = route.params.token;

const loading = ref(true);
const submitting = ref(false);

const invitation = ref(null);

const fullName = ref("");
const password = ref("");
const passwordConfirm = ref("");

const errorMessage = ref("");
const successMessage = ref("");

const loadInvitation = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const response = await invitationService.getInvitation(token);

    invitation.value = response.data;
  } catch (error) {
    console.error(error);

    errorMessage.value =
      error.response?.data?.message ||
      "Davet bağlantısı geçersiz veya süresi dolmuş.";
  } finally {
    loading.value = false;
  }
};

const submitRegister = async () => {
  errorMessage.value = "";
  successMessage.value = "";

  if (!fullName.value.trim()) {
    errorMessage.value = "Ad soyad zorunludur.";
    return;
  }

  if (!password.value) {
    errorMessage.value = "Şifre zorunludur.";
    return;
  }

  if (password.value.length < 8) {
    errorMessage.value = "Şifre en az 8 karakter olmalıdır.";
    return;
  }

  if (password.value !== passwordConfirm.value) {
    errorMessage.value = "Şifreler eşleşmiyor.";
    return;
  }

  try {
    submitting.value = true;

    await invitationService.registerWithInvitation(token, {
      full_name: fullName.value.trim(),
      password: password.value,
    });

    successMessage.value = "Hesabınız başarıyla oluşturuldu.";

    setTimeout(() => {
      router.push("/login");
    }, 1500);
  } catch (error) {
    console.error(error);

    errorMessage.value =
      error.response?.data?.message || "Hesap oluşturulurken bir hata oluştu.";
  } finally {
    submitting.value = false;
  }
};

onMounted(loadInvitation);
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-6">
    <div
      class="w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-7 shadow-xl"
    >
      <!-- Loading -->
      <div
        v-if="loading"
        class="flex flex-col items-center justify-center py-10"
      >
        <span class="loading loading-spinner loading-lg"></span>

        <p class="mt-4 text-sm text-base-content/60">
          Davet kontrol ediliyor...
        </p>
      </div>

      <!-- Error -->
      <div v-else-if="!invitation">
        <h1 class="text-2xl font-bold">Davet Geçersiz</h1>

        <p class="mt-2 text-base-content/60">
          {{ errorMessage }}
        </p>

        <button
          type="button"
          class="btn btn-primary mt-6 w-full"
          @click="router.push('/login')"
        >
          Giriş Sayfasına Git
        </button>
      </div>

      <!-- Form -->
      <div v-else>
        <div class="mb-6">
          <div
            class="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-xl font-bold text-primary"
          >
            {{ invitation.company?.name?.charAt(0)?.toUpperCase() || "S" }}
          </div>

          <h1 class="text-2xl font-bold">
            {{ invitation.company?.name }} şirketine davet edildiniz
          </h1>

          <p class="mt-2 text-sm text-base-content/60">
            Hesabınızı oluşturmak için bilgilerinizi tamamlayın.
          </p>
        </div>

        <!-- Davet Bilgileri -->
        <div
          class="mb-6 space-y-3 rounded-xl border border-base-300 bg-base-200/40 p-4"
        >
          <div>
            <p class="text-xs text-base-content/50">E-posta</p>

            <p class="mt-1 font-medium">
              {{ invitation.email }}
            </p>
          </div>

          <div>
            <p class="text-xs text-base-content/50">Rol</p>

            <p class="mt-1 font-medium">
              {{ invitation.role?.name }}
            </p>
          </div>
        </div>

        <!-- Form -->
        <form class="space-y-4" @submit.prevent="submitRegister">
          <div>
            <label class="mb-2 block text-sm font-semibold"> Ad Soyad </label>

            <input
              v-model="fullName"
              type="text"
              class="input input-bordered w-full"
              placeholder="Ahmet Yılmaz"
              :disabled="submitting"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold"> Şifre </label>

            <input
              v-model="password"
              type="password"
              class="input input-bordered w-full"
              placeholder="En az 8 karakter"
              :disabled="submitting"
            />
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold">
              Şifre Tekrar
            </label>

            <input
              v-model="passwordConfirm"
              type="password"
              class="input input-bordered w-full"
              placeholder="Şifrenizi tekrar girin"
              :disabled="submitting"
            />
          </div>

          <div v-if="errorMessage" class="alert alert-error text-sm">
            {{ errorMessage }}
          </div>

          <div v-if="successMessage" class="alert alert-success text-sm">
            {{ successMessage }}
          </div>

          <button
            type="submit"
            class="btn btn-primary w-full"
            :disabled="submitting"
          >
            <span
              v-if="submitting"
              class="loading loading-spinner loading-sm"
            ></span>

            {{ submitting ? "Hesap oluşturuluyor..." : "Hesabımı Oluştur" }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
