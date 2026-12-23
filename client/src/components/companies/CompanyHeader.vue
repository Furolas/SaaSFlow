<script setup>
import { ArrowLeft, Building2, Pencil, Trash2 } from "lucide-vue-next";
import { useRouter } from "vue-router";

const router = useRouter();

defineProps({
  company: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <div class="space-y-6">
    <!-- Breadcrumb -->
    <button
      class="flex items-center gap-2 text-sm text-base-content/60 hover:text-primary transition"
      @click="router.push('/companies')"
    >
      <ArrowLeft :size="16" />
      <span>Companies</span>
    </button>

    <!-- Header -->
    <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
      <div class="card-body">
        <div class="flex items-start justify-between">
          <!-- Sol -->
          <div class="flex items-center gap-5">
            <!-- Logo -->
            <div
              class="w-20 h-20 rounded-2xl bg-primary text-primary-content flex items-center justify-center text-3xl font-bold shrink-0"
            >
              {{ company.name.charAt(0) }}
            </div>

            <!-- Bilgiler -->
            <div>
              <h1 class="text-3xl font-bold">
                {{ company.name }}
              </h1>

              <p class="text-base-content/60 mt-1">
                {{ company.description }}
              </p>

              <div class="mt-4">
                <div
                  class="badge badge-success badge-outline rounded-full px-4"
                  v-if="company.active"
                >
                  Aktif
                </div>

                <div
                  class="badge badge-error badge-outline rounded-full px-4"
                  v-else
                >
                  Pasif
                </div>
              </div>
            </div>
          </div>

          <!-- Sağ -->
          <div class="flex gap-3">
            <button class="btn btn-outline rounded-xl gap-2">
              <Pencil :size="18" />

              Düzenle
            </button>

            <button class="btn btn-error rounded-xl gap-2">
              <Trash2 :size="18" />

              Sil
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
