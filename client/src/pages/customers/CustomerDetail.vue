<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";

import { getCustomer } from "@/services/customer.service";

const route = useRoute();

const customer = ref(null);

const loading = ref(true);

onMounted(async () => {
  try {
    customer.value = await getCustomer(route.params.id);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="p-8">
    <div v-if="loading" class="flex justify-center py-20">
      <span class="loading loading-spinner loading-lg"></span>
    </div>

    <template v-else>
      <div class="card bg-base-100 shadow-xl">
        <div class="card-body">

          <h1 class="card-title text-3xl">
            {{ customer.full_name }}
          </h1>

          <div class="divider"></div>

          <div class="grid grid-cols-2 gap-6">

            <div>
              <p class="text-sm text-base-content/50">Email</p>
              <p>{{ customer.email || "-" }}</p>
            </div>

            <div>
              <p class="text-sm text-base-content/50">Telefon</p>
              <p>{{ customer.phone || "-" }}</p>
            </div>

            <div>
              <p class="text-sm text-base-content/50">Şirket</p>
              <p>{{ customer.company_name || "-" }}</p>
            </div>

            <div>
              <p class="text-sm text-base-content/50">Website</p>
              <p>{{ customer.website || "-" }}</p>
            </div>

            <div>
              <p class="text-sm text-base-content/50">Şehir</p>
              <p>{{ customer.city || "-" }}</p>
            </div>

            <div>
              <p class="text-sm text-base-content/50">Ülke</p>
              <p>{{ customer.country || "-" }}</p>
            </div>

          </div>

          <div class="divider"></div>

          <p class="text-sm text-base-content/50">
            Notlar
          </p>

          <p>
            {{ customer.notes || "Not bulunmuyor." }}
          </p>

        </div>
      </div>
    </template>
  </div>
</template>