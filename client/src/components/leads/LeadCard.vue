<script setup>
defineProps({
  lead: Object,
});

const statusClass = (status) => {
  switch (status) {
    case "new":
      return "badge-info";

    case "contacted":
      return "badge-warning";

    case "proposal":
      return "badge-secondary";

    case "won":
      return "badge-success";

    case "lost":
      return "badge-error";

    default:
      return "badge-ghost";
  }
};

const statusLabel = (status) => {
  switch (status) {
    case "new":
      return "Yeni";

    case "contacted":
      return "İletişim";

    case "proposal":
      return "Teklif";

    case "won":
      return "Kazanıldı";

    case "lost":
      return "Kaybedildi";

    default:
      return status;
  }
};
</script>

<template>
  <div
    class="bg-base-100 border border-base-300 rounded-2xl p-4 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer"
  >
    <!-- Üst -->
    <div class="flex justify-between items-start">
      <div class="flex gap-3">
        <div class="avatar placeholder">
          <div class="bg-primary text-primary-content rounded-full w-11">
            <span class="font-bold">
              {{ lead.customer?.full_name?.charAt(0) || "?" }}
            </span>
          </div>
        </div>

        <div>
          <div class="font-bold text-[15px]">
            {{ lead.customer?.full_name }}
          </div>

          <div class="text-xs opacity-60">
            {{ lead.customer?.company_name || "Firma Yok" }}
          </div>
        </div>
      </div>

      <div class="dropdown dropdown-end">
        <label tabindex="0" class="btn btn-ghost btn-xs btn-circle"> ⋮ </label>

        <ul
          tabindex="0"
          class="dropdown-content z-[999] menu p-2 shadow-xl bg-base-100 rounded-xl w-44 border border-base-300"
        >
          <li>
            <a @click="$router.push(`/leads/${lead.id}`)"> 👁 Görüntüle </a>
          </li>

          <li>
            <a @click="$router.push(`/leads/${lead.id}/edit`)"> ✏ Düzenle </a>
          </li>

          <div class="divider my-1"></div>

          <li>
            <a class="text-error"> 🗑 Sil </a>
          </li>
        </ul>
      </div>
    </div>
    <!-- Sorumlu Çalışan -->
    <div class="mt-4 flex items-center gap-2 text-sm">
      <span class="text-base-content/50">👤</span>

      <span class="font-medium">
        {{
          lead.assignee?.full_name || lead.assignee?.email || "Sorumlu kişi yok"
        }}
      </span>
    </div>

    <!-- Para -->

    <div class="mt-5">
      <div class="text-xs opacity-60">Tahmini Değer</div>

      <div class="text-xl font-bold text-primary">
        ₺{{ Number(lead.estimated_value || 0).toLocaleString("tr-TR") }}
      </div>
    </div>

    <!-- Alt Bilgiler -->

    <div class="mt-5 flex justify-between items-center">
      <div>
        <div class="text-xs opacity-60">Beklenen</div>

        <div class="text-sm font-medium">
          {{ lead.expected_close_date }}
        </div>
      </div>

      <div>
        <div class="badge badge-outline">
          {{ lead.source }}
        </div>
      </div>
    </div>

    <!-- Status -->

    <div class="mt-4 flex justify-end">
      <div class="badge" :class="statusClass(lead.status)">
        {{ statusLabel(lead.status) }}
      </div>
    </div>
  </div>
</template>
