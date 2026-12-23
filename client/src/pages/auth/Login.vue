<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { onMounted, onBeforeUnmount } from "vue";

const router = useRouter();
const authStore = useAuthStore();

const email = ref("");
const password = ref("");

const loading = ref(false);
const error = ref("");

const handleLogin = async () => {
  try {
    loading.value = true;
    error.value = "";

    await authStore.login({
      email: email.value,
      password: password.value,
    });

    if (authStore.isSuperAdmin) {
      await router.replace("/platform");
      return;
    }

    if (authStore.hasPermission("dashboard.view")) {
      await router.replace("/dashboard");
      return;
    }

    if (authStore.hasPermission("customers.view")) {
      await router.replace("/customers");
      return;
    }

    if (authStore.hasPermission("leads.view")) {
      await router.replace("/leads");
      return;
    }

    if (authStore.hasPermission("users.view")) {
      await router.replace("/users");
      return;
    }

    if (authStore.hasPermission("teams.view")) {
      await router.replace("/teams");
      return;
    }

    if (authStore.hasPermission("audit.view")) {
      await router.replace("/audit");
      return;
    }

    if (authStore.hasPermission("settings.manage")) {
      await router.replace("/settings");
      return;
    }

    error.value = "Bu kullanıcıya erişim yetkisi tanımlanmamış.";
  } catch (err) {
    const message = err.response?.data?.message;

    if (message === "Invalid login credentials") {
      error.value = "E-posta veya şifre hatalı.";
    } else {
      error.value = message || "Giriş başarısız.";
    }
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  document.documentElement.setAttribute("data-theme", "dark");
});

onBeforeUnmount(() => {
  const savedTheme = localStorage.getItem("theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
});
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-base-200 via-base-300 to-base-200"
  >
    <div class="card w-full max-w-lg bg-base-100 shadow-2xl">
      <div class="card-body p-10">
        <h1 class="text-4xl font-bold text-center">SaaS CRM</h1>

        <p class="text-center text-base-content/60 mt-2 mb-8">
          Devam Etmek İçin Oturum Açın
        </p>

        <div class="mb-5">
          <label class="block text-sm font-medium mb-2"> Email </label>

          <input
            v-model="email"
            type="email"
            class="input input-bordered input-lg w-full"
            placeholder="furkan@example.com"
          />
        </div>

        <div class="mb-5">
          <label class="block text-sm font-medium mb-2"> Şifre </label>

          <input
            v-model="password"
            type="password"
            class="input input-bordered input-lg w-full"
            placeholder="********"
            @keyup.enter="handleLogin"
          />
        </div>

        <div v-if="error" class="alert alert-error mb-5">
          <span>{{ error }}</span>
        </div>

        <button
          class="btn btn-primary btn-lg w-full"
          :disabled="loading"
          @click="handleLogin"
        >
          <span
            v-if="loading"
            class="loading loading-spinner loading-sm"
          ></span>

          {{ loading ? "Giriş Yapılıyor..." : "Giriş Yap" }}
        </button>
      </div>
    </div>
  </div>
</template>
