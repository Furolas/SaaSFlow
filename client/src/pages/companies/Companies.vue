<script setup>
import { ref } from "vue";

import CompanyToolbar from "@/components/companies/CompanyToolbar.vue";
import CompanyFilters from "@/components/companies/CompanyFilters.vue";
import CompanyTable from "@/components/companies/CompanyTable.vue";

const search = ref("");
const status = ref("");
const pageSize = ref(10);
</script>

<template>
  <div class="page-container">
    <CompanyToolbar />

    <CompanyFilters
      v-model:search="search"
      v-model:status="status"
      v-model:page-size="pageSize"
    />

    <CompanyTable :search="search" :status="status" :page-size="pageSize" />
  </div>
</template>
