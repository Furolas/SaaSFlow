<script setup>
import { Plus, Building2 } from "lucide-vue-next";
import { useRouter } from "vue-router";

const router = useRouter();
</script>

<template>
  <div
    class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
  >
    <div class="flex items-start gap-3">
      <div
        class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <Building2 :size="20" :stroke-width="2" />
      </div>

      <div>
        <h1 class="text-3xl font-bold tracking-tight text-base-content">
          Firmalar
        </h1>
      </div>
    </div>

    <button
      type="button"
      class="btn btn-primary min-h-10 h-10 rounded-xl gap-2 px-4 shadow-sm"
      @click="router.push('/companies/create')"
    >
      <Plus :size="17" :stroke-width="2" />
      Yeni Firma
    </button>
  </div>
</template>
