<script setup>
import { computed, onMounted, ref } from "vue";
import { Menu, Bell, Search, ChevronDown } from "lucide-vue-next";
import { useRoute, useRouter } from "vue-router";

import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

const userInitials = computed(() => {
  const name =
    authStore.profile?.full_name || authStore.user?.email || "Kullanıcı";

  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
});

import notificationService from "@/services/notification.service.js";

defineProps({
  collapsed: Boolean,
});

const emit = defineEmits(["toggle"]);

const route = useRoute();

const router = useRouter();

const unreadCount = ref(0);

const notifications = ref([]);
const notificationsLoading = ref(false);

const loadUnreadCount = async () => {
  try {
    const response = await notificationService.getUnreadCount();

    unreadCount.value = response.data?.count ?? 0;
  } catch (error) {
    console.error(
      "NOTIFICATION COUNT ERROR:",
      error.response?.data || error.message,
    );

    unreadCount.value = 0;
  }
};

const loadNotifications = async () => {
  notificationsLoading.value = true;

  try {
    const response = await notificationService.getAll();

    notifications.value = response.data ?? [];
  } catch (error) {
    console.error(
      "NOTIFICATIONS ERROR:",
      error.response?.data || error.message,
    );

    notifications.value = [];
  } finally {
    notificationsLoading.value = false;
  }
};

const handleNotificationClick = async (notification) => {
  try {
    if (!notification.is_read) {
      await notificationService.markAsRead(notification.id);

      notification.is_read = true;
      notification.read_at = new Date().toISOString();

      unreadCount.value = Math.max(0, unreadCount.value - 1);
    }

    if (!notification.link) {
      return;
    }

    const targetRoute = router.resolve(notification.link);

    // Zaten aynı detay sayfasındaysak tekrar yönlendirmeye çalışma.
    if (route.fullPath === targetRoute.fullPath) {
      return;
    }

    await router.push(targetRoute.fullPath);

    // Router herhangi bir sebeple geçiş yapmadıysa fallback.
    if (route.fullPath !== targetRoute.fullPath) {
      window.location.assign(targetRoute.fullPath);
    }
  } catch (error) {
    console.error(
      "NOTIFICATION CLICK ERROR:",
      error.response?.data || error.message,
    );
  }
};

const markAllNotificationsAsRead = async () => {
  if (unreadCount.value === 0) {
    return;
  }

  try {
    await notificationService.markAllAsRead();

    notifications.value = notifications.value.map((notification) => ({
      ...notification,
      is_read: true,
      read_at: notification.read_at || new Date().toISOString(),
    }));

    unreadCount.value = 0;
  } catch (error) {
    console.error(
      "MARK ALL NOTIFICATIONS READ ERROR:",
      error.response?.data || error.message,
    );
  }
};

onMounted(() => {
  loadUnreadCount();
  loadNotifications();
});

const staticPageTitles = {
  "/": "Dashboard",
  "/dashboard": "Dashboard",

  "/companies": "Firmalar",
  "/companies/create": "Firma Oluştur",

  "/customers": "Müşteriler",
  "/customers/create": "Müşteri Oluştur",

  "/leads": "Leadler",
  "/leads/create": "Lead Oluştur",

  "/users": "Çalışanlar",
  "/users/create": "Çalışan Oluştur",

  "/teams": "Takımlar",
  "/teams/create": "Takım Oluştur",
  "/teams/edit/:id": "Takım Düzenle",

  "/billing": "Abonelik",
  "/billing/plans": "Planlar",
  "/billing/invoices": "Faturalar",
  "/billing/payment-method": "Ödeme Yöntemi",

  "/audit": "Audit Log",
  "/audit/logs": "Audit Log",

  "/settings": "Ayarlar",
  "/settings/general": "Genel Ayarlar",
  "/settings/permissions": "İzinler",
  "/settings/integrations": "Entegrasyonlar",
  "/settings/notifications": "Bildirimler",
  "/settings/security": "Güvenlik",
  "/settings/api": "API Anahtarları",
  "/settings/appearance": "Görünüm",
  "/settings/branding": "Markalaşma",
  "/settings/advanced": "Gelişmiş Ayarlar",
  "/settings/billing": "Faturalandırma",
  "/settings/subscription": "Abonelik",
  "/settings/support": "Destek",
  "/settings/feedback": "Geri Bildirim",
  "/settings/about": "Hakkında",
  "/settings/terms": "Kullanım Şartları",
  "/settings/privacy": "Gizlilik Politikası",
  "/settings/cookies": "Çerez Politikası",
  "/settings/licenses": "Lisanslar",
  "/settings/credits": "Krediler",
  "/settings/changelog": "Değişiklik Günlüğü",
  "/settings/roadmap": "Yol Haritası",
  "/settings/faq": "SSS",
  "/settings/contact": "İletişim",
  "/settings/report-bug": "Hata Bildir",
  "/settings/request-feature": "Özellik Talebi",
  "/settings/donate": "Bağış Yap",
  "/settings/partners": "Ortaklar",
  "/settings/affiliates": "Ortaklık Programı",
  "/settings/press": "Basın",
  "/settings/careers": "Kariyer",
  "/settings/blog": "Blog",
  "/settings/newsletter": "Bülten",
  "/settings/webinars": "Webinarlar",
  "/settings/events": "Etkinlikler",
  "/settings/community": "Topluluk",
  "/settings/forum": "Forum",
};

const title = computed(() => {
  const path = route.path;

  // USERS
  if (/^\/users\/edit\/[^/]+$/.test(path)) {
    return "Çalışan Düzenle";
  }

  if (/^\/users\/[^/]+\/edit$/.test(path)) {
    return "Çalışan Düzenle";
  }

  if (/^\/users\/[^/]+$/.test(path)) {
    return "Çalışan Oluştur";
  }

  // LEADS
  if (/^\/leads\/[^/]+\/edit$/.test(path)) {
    return "Lead Düzenle";
  }

  if (/^\/leads\/[^/]+$/.test(path)) {
    return "Lead Detayı";
  }

  // CUSTOMERS
  if (/^\/customers\/[^/]+\/edit$/.test(path)) {
    return "Müşteri Düzenle";
  }

  if (/^\/customers\/[^/]+$/.test(path)) {
    return "Müşteri Detayı";
  }

  // COMPANIES
  if (/^\/companies\/[^/]+\/edit$/.test(path)) {
    return "Firma Düzenle";
  }

  if (/^\/companies\/[^/]+$/.test(path)) {
    return "Firma Oluştur";
  }

  // TEAMS

  if (/^\/teams\/[^/]+$/.test(path)) {
    return "Takım Detayı";
  }
  if (/^\/teams\/[^/]+\/edit$/.test(path)) {
    return "Takım Düzenle";
  }

  return staticPageTitles[path] || "Dashboard";
});
</script>

<template>
  <header
    class="flex h-16 shrink-0 items-center justify-between border-b border-base-300 bg-base-100 px-8"
  >
    <div class="flex items-center gap-5">
      <button
        type="button"
        class="btn btn-ghost btn-square rounded-xl hover:bg-base-200"
        aria-label="Menüyü aç veya kapat"
        @click="emit('toggle')"
      >
        <Menu class="h-5 w-5" />
      </button>

      <div class="flex flex-col">
        <div
          class="flex items-center gap-2 text-xs uppercase tracking-wider text-base-content/50"
        ></div>
      </div>
    </div>

    <div class="hidden xl:flex">
      <label
        class="input input-bordered flex w-96 items-center gap-3 border-base-300 bg-base-100 transition-all duration-200 hover:border-primary/40 focus-within:border-primary"
      >
        <Search class="h-4 w-4 opacity-50" />

        <input
          type="text"
          class="grow bg-transparent placeholder:text-base-content/40"
          placeholder="Ara..."
        />
      </label>
    </div>

    <div class="flex items-center gap-3">
      <div class="dropdown dropdown-end">
        <!-- ZİL -->
        <button
          type="button"
          tabindex="0"
          class="btn btn-ghost btn-circle relative transition-colors hover:bg-base-200"
          aria-label="Bildirimler"
        >
          <Bell class="h-5 w-5" />

          <span
            v-if="unreadCount > 0"
            class="badge badge-error badge-sm absolute -right-1 -top-1 min-w-5 px-1 text-[10px] text-error-content"
          >
            {{ unreadCount > 99 ? "99+" : unreadCount }}
          </span>
        </button>

        <!-- BİLDİRİM PANELİ -->
        <div
          tabindex="0"
          class="dropdown-content top-full z-[50] mt-3 w-[380px] overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
        >
          <!-- HEADER -->
          <div
            class="flex items-center justify-between border-b border-base-300 px-5 py-4"
          >
            <div>
              <h3 class="font-bold text-base-content">Bildirimler</h3>

              <p class="mt-0.5 text-xs text-base-content/50">
                {{ unreadCount }} okunmamış bildirim
              </p>
            </div>
            <button
              v-if="unreadCount > 0"
              type="button"
              class="btn btn-ghost btn-sm text-xs text-primary"
              @click.stop="markAllNotificationsAsRead"
            >
              Tümünü okundu yap
            </button>
          </div>

          <!-- LOADING -->
          <div
            v-if="notificationsLoading"
            class="flex items-center justify-center py-12"
          >
            <span
              class="loading loading-spinner loading-md text-primary"
            ></span>
          </div>

          <!-- BOŞ -->
          <div
            v-else-if="notifications.length === 0"
            class="px-6 py-12 text-center"
          >
            <div
              class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-base-200"
            >
              <Bell class="h-5 w-5 text-base-content/40" />
            </div>

            <p class="font-medium">Bildirim yok</p>

            <p class="mt-1 text-sm text-base-content/50">
              Yeni bildirimlerin burada görünecek.
            </p>
          </div>

          <!-- LİSTE -->
          <div v-else class="max-h-[420px] overflow-y-auto">
            <button
              v-for="notification in notifications"
              :key="notification.id"
              type="button"
              class="relative flex w-full gap-3 border-b border-base-300 px-5 py-4 text-left transition last:border-b-0 hover:bg-base-200/60 cursor-pointer"
              :class="!notification.is_read ? 'bg-primary/5' : ''"
              @click="handleNotificationClick(notification)"
            >
              <!-- DURUM NOKTASI -->
              <div class="pt-2">
                <span
                  class="block h-2.5 w-2.5 rounded-full"
                  :class="
                    notification.is_read ? 'bg-base-content/20' : 'bg-primary'
                  "
                ></span>
              </div>

              <!-- CONTENT -->
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-3">
                  <p
                    class="truncate text-sm"
                    :class="notification.is_read ? 'font-medium' : 'font-bold'"
                  >
                    {{ notification.title }}
                  </p>

                  <span
                    v-if="!notification.is_read"
                    class="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary"
                  ></span>
                </div>

                <p
                  v-if="notification.message"
                  class="mt-1 line-clamp-2 text-xs leading-5 text-base-content/60"
                >
                  {{ notification.message }}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-ghost h-16 gap-3 rounded-2xl px-3 normal-case transition-all duration-200 hover:bg-base-200 hover:shadow-sm"
        >
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-violet-500 ring-2 ring-base-300"
          >
            <span class="text-[20px] font-bold leading-none text-white">
              {{ userInitials }}
            </span>
          </div>

          <div class="hidden flex-col items-start leading-tight md:flex">
            <span class="text-[15px] font-bold text-base-content">
              {{ authStore.profile?.full_name || "Kullanıcı" }}
            </span>

            <span class="text-[13px] text-base-content/60">
              {{
                authStore.isSuperAdmin
                  ? "Super Admin"
                  : authStore.profile?.role?.name ||
                    authStore.profile?.role?.code ||
                    "-"
              }}
            </span>
          </div>

          <ChevronDown class="ml-1 h-4 w-4 opacity-60" />
        </button>

        <ul
          tabindex="0"
          class="menu dropdown-content top-full z-[1] w-48 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl"
        >
          <li>
            <RouterLink
              to="/profile"
              class="rounded-xl text-[15px] transition-colors hover:bg-base-200"
            >
              Profilim
            </RouterLink>
          </li>

          <li v-if="authStore.hasPermission('settings.manage')">
            <RouterLink
              to="/settings"
              class="rounded-xl text-[15px] transition-colors hover:bg-base-200"
            >
              Ayarlar
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>
