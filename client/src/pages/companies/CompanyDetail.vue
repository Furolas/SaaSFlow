<script setup>
import CompanyHeader from "@/components/companies/CompanyHeader.vue";
import CompanyStats from "@/components/companies/CompanyStats.vue";
import CompanyInfoCard from "@/components/companies/CompanyInfoCard.vue";
import CompanySidebar from "@/components/companies/CompanySidebar.vue";
import CompanyTimeline from "@/components/companies/CompanyTimeline.vue";
import CompanyContactCard from "@/components/companies/CompanyContactCard.vue";

const company = {
  id: 1,
  name: "OpenAI",
  description: "Artificial Intelligence Company",
  active: true,

  phone: "+1 (555) 123-4567",
  email: "contact@openai.com",
  website: "www.openai.com",
  address: "San Francisco, California",
};

const stats = {
  leads: 28,
  customers: 11,
  deals: 7,
  activities: 153,
};
</script>

<template>
  <div class="space-y-6">
    <CompanyHeader :company="company" />

    <CompanyStats :stats="stats" />
    <div class="grid xl:grid-cols-3 gap-6">
      <div class="xl:col-span-2">
        <CompanyInfoCard :company="company" />
        <div class="mt-6">
          <CompanyContactCard :company="company" />
        </div>
        <div class="mt-6">
          <CompanyTimeline />
        </div>
      </div>

      <div>
        <CompanySidebar />
      </div>
    </div>
  </div>
</template>
