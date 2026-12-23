<script setup>
import { Phone, Mail, Globe, MapPin } from "lucide-vue-next";

defineProps({
  company: Object,
});
</script>

<template>
  <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
    <div class="card-body">
      <h2 class="card-title">İletişim Bilgileri</h2>

      <div class="divider my-2"></div>

      <div class="space-y-5">
        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"
          >
            <Phone :size="18" />
          </div>

          <div>
            <div class="text-sm opacity-60">Telefon</div>

            <div class="font-medium">
              {{ company.phone }}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center"
          >
            <Mail :size="18" />
          </div>

          <div>
            <div class="text-sm opacity-60">Email</div>

            <div class="font-medium">
              {{ company.email }}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-info/10 text-info flex items-center justify-center"
          >
            <Globe :size="18" />
          </div>

          <div>
            <div class="text-sm opacity-60">Website</div>

            <a href="#" class="link link-primary">
              {{ company.website }}
            </a>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center"
          >
            <MapPin :size="18" />
          </div>

          <div>
            <div class="text-sm opacity-60">Adres</div>

            <div class="font-medium">
              {{ company.address }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
