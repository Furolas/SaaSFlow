<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";

import { getCustomers } from "@/services/customer.service";
import { searchCustomers } from "@/services/customer.service";
import { createLead } from "@/services/lead.service";

import { showSuccess, showError } from "@/utils/toast";

const router = useRouter();

const customerResults = ref([]);

const loading = ref(false);
const saving = ref(false);

const errors = ref({});

const customerSearch = ref("");

const selectedCustomer = ref(null);

const showDropdown = ref(false);

const form = ref({
  customer_id: "",
  status: "new",
  source: "",
  estimated_value: "",
  expected_close_date: "",
  notes: "",
});

const validateForm = () => {
  errors.value = {};

  if (!form.value.customer_id) {
    errors.value.customer_id = "Müşteri seçmelisiniz.";
  }

  if (form.value.estimated_value && Number(form.value.estimated_value) < 0) {
    errors.value.estimated_value = "Tahmini tutar negatif olamaz.";
  }

  return Object.keys(errors.value).length === 0;
};

const saveLead = async () => {
  if (!validateForm()) {
    return;
  }

  saving.value = true;

  try {
    await createLead(form.value);
    showSuccess("Potansiyel müşteri başarıyla oluşturuldu.");
    router.push("/leads");
  } catch (err) {
    console.error(err);

    showError(err.response?.data?.message || "Lead oluşturulamadı.");
  } finally {
    saving.value = false;
  }
};

onMounted(() => {});

let customerTimeout;

const searchCustomer = () => {
  clearTimeout(customerTimeout);

  customerTimeout = setTimeout(async () => {
    if (!customerSearch.value.trim()) {
      customerResults.value = [];
      showDropdown.value = false;
      return;
    }

    try {
      customerResults.value = await searchCustomers(customerSearch.value);

      showDropdown.value = true;
    } catch (err) {
      console.error(err);
    }
  }, 300);
};

const selectCustomer = (customer) => {
  selectedCustomer.value = customer;

  customerSearch.value = customer.full_name;

  form.value.customer_id = customer.id;

  customerResults.value = [];

  showDropdown.value = false;
};
</script>

<template>
  <div class="p-8">
    <div class="mb-8">
      <h1 class="text-4xl font-bold">Yeni Lead</h1>

      <p class="text-base-content/60 mt-2">Yeni bir lead oluştur.</p>
    </div>

    <div class="card bg-base-100 shadow-xl max-w-5xl mx-auto">
      <div class="card-body space-y-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Müşteri -->

          <div class="form-control">
            <label class="label">
              <span class="label-text"> Müşteri </span>
            </label>

            <div class="relative">
              <input
                v-model="customerSearch"
                @input="searchCustomer"
                type="text"
                placeholder="Müşteri ara..."
                class="input input-bordered w-full"
              />

              <div
                v-if="showDropdown && customerResults.length"
                class="absolute z-50 w-full bg-base-100 border rounded-lg mt-1 shadow-lg"
              >
                <div
                  v-for="customer in customerResults"
                  :key="customer.id"
                  @click="selectCustomer(customer)"
                  class="p-3 hover:bg-base-200 cursor-pointer"
                >
                  <div class="font-semibold">
                    {{ customer.full_name }}
                  </div>

                  <div class="text-sm opacity-60">
                    {{ customer.company_name }}
                  </div>
                </div>
              </div>
            </div>

            <p v-if="errors.customer_id" class="text-error text-sm mt-2">
              {{ errors.customer_id }}
            </p>
          </div>

          <!-- Durum -->

          <div class="form-control cursor-pointer">
            <label class="label">
              <span class="label-text"> Durum </span>
            </label>

            <select v-model="form.status" class="select select-bordered w-full">
              <option value="new">Yeni</option>
              <option value="contacted">İletişime Geçildi</option>
              <option value="proposal">Teklif</option>
              <option value="won">Kazanıldı</option>
              <option value="lost">Kaybedildi</option>
            </select>
          </div>

          <!-- Kaynak -->

          <div class="form-control">
            <label class="label">
              <span class="label-text"> Kaynak </span>
            </label>

            <input v-model="form.source" class="input input-bordered w-full" />
          </div>

          <!-- Tahmini Tutar -->

          <div class="form-control">
            <label class="label">
              <span class="label-text"> Tahmini Tutar </span>
            </label>

            <input
              v-model="form.estimated_value"
              type="number"
              class="input input-bordered w-full"
            />

            <p v-if="errors.estimated_value" class="text-error text-sm mt-2">
              {{ errors.estimated_value }}
            </p>
          </div>

          <!-- Beklenen Kapanış -->

          <div class="form-control">
            <label class="label">
              <span class="label-text"> Beklenen Kapanış </span>
            </label>

            <input
              v-model="form.expected_close_date"
              type="date"
              class="input input-bordered w-full"
            />
          </div>

          <!-- Boş Alan -->

          <div></div>

          <!-- Notlar -->

          <div class="form-control lg:col-span-2">
            <label class="label">
              <span class="label-text"> Notlar </span>
            </label>

            <textarea
              v-model="form.notes"
              rows="6"
              class="textarea textarea-bordered w-full"
            ></textarea>
          </div>
        </div>

        <div class="divider"></div>

        <div class="card-actions justify-end">
          <button
            class="btn btn-ghost"
            :disabled="saving"
            @click="router.back()"
          >
            İptal
          </button>

          <button class="btn btn-primary" :disabled="saving" @click="saveLead">
            <span
              v-if="saving"
              class="loading loading-spinner loading-sm"
            ></span>

            {{ saving ? "Oluşturuluyor..." : "Lead Oluştur" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
