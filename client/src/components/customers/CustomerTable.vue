<script setup>
import { ref, onMounted } from "vue";
import { RouterLink } from "vue-router";
import { MoreVertical } from "lucide-vue-next";
import { getCustomers, deleteCustomer } from "@/services/customer.service";
import { showSuccess, showError } from "@/utils/toast";

const customers = ref([]);
const loading = ref(false);

const loadCustomers = async () => {
  try {
    loading.value = true;

    customers.value = await getCustomers();
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const removeCustomer = async (id) => {
  const confirmed = window.confirm(
    "Bu müşteriyi silmek istediğinize emin misiniz?",
  );

  if (!confirmed) return;

  try {
    await deleteCustomer(id);

    showSuccess("Müşteri başarıyla silindi.");

    await loadCustomers();
  } catch (err) {
    console.error(err);

    showError("Müşteri silinemedi.");
  }
};

onMounted(loadCustomers);
</script>

<template>
  <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
    <div v-if="loading" class="flex justify-center items-center py-20">
      <span class="loading loading-spinner loading-lg"></span>
    </div>

    <div
      v-else-if="customers.length === 0"
      class="text-center py-20 text-base-content/60"
    >
      Henüz müşteri bulunmuyor.
    </div>

    <div v-else class="overflow-x-auto">
      <table class="table">
        <thead>
          <tr>
            <th>Müşteri</th>
            <th>Firma</th>
            <th>Telefon</th>
            <th>Email</th>
            <th>Şehir</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="customer in customers" :key="customer.id" class="hover">
            <td>
              <div class="flex items-center gap-4">
                <div
                  class="w-12 h-12 rounded-xl bg-primary text-primary-content flex items-center justify-center font-bold text-lg"
                >
                  {{ customer.full_name.charAt(0).toUpperCase() }}
                </div>

                <div>
                  <div class="font-semibold">
                    {{ customer.full_name }}
                  </div>

                  <div class="text-xs opacity-60">
                    {{ customer.country }}
                  </div>
                </div>
              </div>
            </td>

            <td>
              {{ customer.company_name || "-" }}
            </td>

            <td>
              {{ customer.phone || "-" }}
            </td>

            <td>
              {{ customer.email || "-" }}
            </td>

            <td>
              {{ customer.city || "-" }}
            </td>

            <td>
              <div class="dropdown dropdown-end">
                <button tabindex="0" class="btn btn-ghost btn-circle">
                  <MoreVertical :size="18" />
                </button>

                <ul
                  class="dropdown-content menu bg-base-100 rounded-box border border-base-300 shadow-xl w-44 z-50"
                >
                  <li>
                    <RouterLink :to="`/customers/${customer.id}`">
                      Detay
                    </RouterLink>
                  </li>

                  <li>
                    <RouterLink :to="`/customers/${customer.id}/edit`">
                      Düzenle
                    </RouterLink>
                  </li>

                  <div class="divider my-1"></div>

                  <li>
                    <button
                      class="text-error"
                      @click.stop="removeCustomer(customer.id)"
                    >
                      Sil
                    </button>
                  </li>
                </ul>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
