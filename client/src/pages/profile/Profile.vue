<script setup>
import { ref, computed } from "vue";
import { useAuthStore } from "@/stores/auth";
import {
  UserRound,
  LockKeyhole,
  ShieldCheck,
  Mail,
  Phone,
  BriefcaseBusiness,
} from "lucide-vue-next";
import { showSuccess, showError } from "@/utils/toast";
import AuthService from "@/services/auth.service";

const authStore = useAuthStore();

const profile = computed(() => authStore.profile);

const fullName = ref(profile.value?.full_name || "");
const phone = ref(profile.value?.phone || "");
const jobTitle = ref(profile.value?.job_title || "");

const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");

const savingProfile = ref(false);
const changingPassword = ref(false);

const saveProfile = async () => {
  try {
    savingProfile.value = true;

    const response = await AuthService.updateProfile({
      full_name: fullName.value.trim(),
      phone: phone.value.trim(),
      job_title: jobTitle.value.trim(),
    });

    authStore.profile = response.data.profile;

    showSuccess("Profil başarıyla güncellendi.");
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);

    showError(error.response?.data?.message || "Profil güncellenemedi.");
  } finally {
    savingProfile.value = false;
  }
};

const changePassword = async () => {
  if (!currentPassword.value) {
    showError("Mevcut şifrenizi girin.");
    return;
  }

  if (!newPassword.value || newPassword.value.length < 8) {
    showError("Yeni şifre en az 8 karakter olmalıdır.");
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    showError("Yeni şifreler eşleşmiyor.");
    return;
  }

  if (currentPassword.value === newPassword.value) {
    showError("Yeni şifre mevcut şifreden farklı olmalıdır.");
    return;
  }

  try {
    changingPassword.value = true;

    await AuthService.changePassword({
      current_password: currentPassword.value,
      new_password: newPassword.value,
    });

    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";

    showSuccess("Şifreniz başarıyla değiştirildi.");
  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    showError(
      error.response?.data?.message || "Şifre değiştirilirken bir hata oluştu.",
    );
  } finally {
    changingPassword.value = false;
  }
};
</script>

<template>
  <section
    class="flex h-[calc(100dvh-8rem)] min-h-0 flex-col gap-4 overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 p-6 shadow-sm"
  >
    <!-- PAGE HEADER -->
    <div class="flex shrink-0 items-center gap-3">
      <div
        class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <UserRound :size="20" />
      </div>

      <div>
        <h1 class="text-2xl font-bold tracking-tight">Profilim</h1>

        <p class="mt-0.5 text-sm text-base-content/50">
          Kişisel bilgilerinizi ve hesap güvenliğinizi yönetin.
        </p>
      </div>
    </div>

    <!-- MAIN GRID -->
    <div
      class="grid min-h-0 flex-1 grid-cols-1 gap-4 xl:grid-cols-[280px_minmax(0,1fr)]"
    >
      <!-- ========================= -->
      <!-- SOL: PROFİL ÖZETİ -->
      <!-- ========================= -->

      <aside
        class="flex h-full min-h-0 flex-col rounded-2xl border border-base-300/80 bg-base-100 p-5 shadow-sm"
      >
        <div class="flex flex-col items-center text-center">
          <!-- Avatar -->
          <div class="relative">
            <div
              class="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary ring-1 ring-primary/15"
            >
              {{ profile?.full_name?.charAt(0)?.toUpperCase() || "U" }}
            </div>

            <div
              class="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-base-100 bg-success"
            />
          </div>

          <!-- Name -->
          <h2 class="mt-4 text-lg font-semibold">
            {{ profile?.full_name || "Kullanıcı" }}
          </h2>

          <!-- Email -->
          <p class="mt-1 max-w-full truncate text-sm text-base-content/50">
            {{ authStore.user?.email || "-" }}
          </p>

          <!-- Role -->
          <span
            class="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            <ShieldCheck :size="13" />

            {{ profile?.role?.name || profile?.role?.code || "-" }}
          </span>
        </div>

        <div class="my-5 h-px bg-base-300/70" />

        <!-- Account Details -->
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-3">
            <span class="text-sm text-base-content/50"> Durum </span>

            <span
              class="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-xs font-medium text-success"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-success" />

              Aktif
            </span>
          </div>

          <div class="flex items-start justify-between gap-3">
            <span class="shrink-0 text-sm text-base-content/50">
              Son giriş
            </span>

            <span class="text-right text-sm font-medium">
              {{
                profile?.last_login_at
                  ? new Date(profile.last_login_at).toLocaleString("tr-TR")
                  : "-"
              }}
            </span>
          </div>

          <div class="flex items-center justify-between gap-3">
            <span class="text-sm text-base-content/50"> Dil </span>

            <span class="text-sm font-medium">
              {{ profile?.language?.toUpperCase() || "TR" }}
            </span>
          </div>
        </div>

        <!-- Bottom info -->
        <div
          class="mt-auto rounded-xl border border-base-300/60 bg-base-200/20 p-3"
        >
          <p class="text-xs leading-5 text-base-content/45">
            Profil bilgileriniz şirket içerisindeki kullanıcı hesabınızda
            görüntülenir.
          </p>
        </div>
      </aside>

      <!-- ========================= -->
      <!-- SAĞ TARAF -->
      <!-- ========================= -->

      <div class="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4">
        <!-- KİŞİSEL BİLGİLER -->
        <div
          class="rounded-2xl border border-base-300/80 bg-base-100 shadow-sm"
        >
          <!-- Card Header -->
          <div
            class="flex items-center justify-between border-b border-base-300/70 px-5 py-4"
          >
            <div>
              <h2 class="text-base font-semibold">Kişisel Bilgiler</h2>

              <p class="mt-0.5 text-xs text-base-content/45">
                Profilinizde görünen temel bilgileri güncelleyin.
              </p>
            </div>

            <UserRound :size="18" class="text-base-content/30" />
          </div>

          <!-- Card Body -->
          <div class="p-5">
            <div class="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
              <!-- Full Name -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  Ad Soyad
                </label>

                <div class="relative">
                  <UserRound
                    :size="16"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/35"
                  />

                  <input
                    v-model="fullName"
                    type="text"
                    class="input input-bordered h-10 w-full bg-base-200/20 pl-3 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <!-- Email -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  E-posta
                </label>

                <div class="relative">
                  <Mail
                    :size="16"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/30"
                  />

                  <input
                    :value="authStore.user?.email || ''"
                    type="email"
                    class="input input-bordered h-10 w-full bg-base-200/40 pl-3 text-base-content/50"
                    disabled
                  />
                </div>
              </div>

              <!-- Phone -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  Telefon
                </label>

                <div class="relative">
                  <Phone
                    :size="16"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/35"
                  />

                  <input
                    v-model="phone"
                    type="text"
                    class="input input-bordered h-10 w-full bg-base-200/20 pl-3 focus:border-primary focus:outline-none"
                    placeholder="+90 5xx xxx xx xx"
                  />
                </div>
              </div>

              <!-- Job -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  Pozisyon
                </label>

                <div class="relative">
                  <BriefcaseBusiness
                    :size="16"
                    class="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/35"
                  />

                  <input
                    v-model="jobTitle"
                    type="text"
                    class="input input-bordered h-10 w-full bg-base-200/20 pl-3 focus:border-primary focus:outline-none"
                    placeholder="Örn. Satış Uzmanı"
                  />
                </div>
              </div>
            </div>

            <div class="mt-4 flex justify-end">
              <button
                type="button"
                class="btn btn-primary btn-sm min-w-40"
                :disabled="savingProfile"
                @click="saveProfile"
              >
                <span
                  v-if="savingProfile"
                  class="loading loading-spinner loading-xs"
                />

                {{
                  savingProfile ? "Kaydediliyor..." : "Değişiklikleri Kaydet"
                }}
              </button>
            </div>
          </div>
        </div>

        <!-- HESAP GÜVENLİĞİ -->
        <div
          class="flex min-h-0 flex-col rounded-2xl border border-base-300/80 bg-base-100 shadow-sm"
        >
          <!-- Card Header -->
          <div
            class="flex shrink-0 items-center gap-3 border-b border-base-300/70 px-5 py-4"
          >
            <div
              class="flex h-9 w-9 items-center justify-center rounded-lg bg-warning/10 text-warning"
            >
              <LockKeyhole :size="17" />
            </div>

            <div>
              <h2 class="text-base font-semibold">Hesap Güvenliği</h2>

              <p class="mt-0.5 text-xs text-base-content/45">
                Hesap şifrenizi güvenli şekilde güncelleyin.
              </p>
            </div>
          </div>

          <!-- Card Body -->
          <div class="flex min-h-0 flex-1 flex-col p-5">
            <!-- Password fields -->
            <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <!-- Current -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  Mevcut Şifre
                </label>

                <input
                  v-model="currentPassword"
                  type="password"
                  autocomplete="current-password"
                  class="input input-bordered h-10 w-full bg-base-200/20"
                  placeholder="••••••••"
                />
              </div>

              <!-- New -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  Yeni Şifre
                </label>

                <input
                  v-model="newPassword"
                  type="password"
                  autocomplete="new-password"
                  class="input input-bordered h-10 w-full bg-base-200/20"
                  placeholder="En az 8 karakter"
                />
              </div>

              <!-- Confirm -->
              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-base-content/75">
                  Yeni Şifre Tekrar
                </label>

                <input
                  v-model="confirmPassword"
                  type="password"
                  autocomplete="new-password"
                  class="input input-bordered h-10 w-full bg-base-200/20"
                  placeholder="Şifrenizi tekrar girin"
                />
              </div>
            </div>

            <!-- Password Info -->
            <div
              class="mt-4 flex items-start gap-3 rounded-xl border border-base-300/60 bg-base-200/20 px-4 py-3"
            >
              <ShieldCheck
                :size="17"
                class="mt-0.5 shrink-0 text-base-content/40"
              />

              <p class="text-xs leading-5 text-base-content/50">
                Güçlü bir şifre için en az 8 karakter, büyük-küçük harf, sayı ve
                sembol kullanmanız önerilir.
              </p>
            </div>

            <!-- Button -->
            <div class="mt-auto flex justify-end pt-4">
              <button
                type="button"
                class="btn btn-primary btn-sm min-w-40"
                :disabled="changingPassword"
                @click="changePassword"
              >
                <span
                  v-if="changingPassword"
                  class="loading loading-spinner loading-xs"
                />

                {{ changingPassword ? "Güncelleniyor..." : "Şifreyi Değiştir" }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
