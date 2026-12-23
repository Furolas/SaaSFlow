<script setup>
defineProps({
  company: Object,
});
</script>

<template>
  <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl">
    <div class="card-body">
      <h2 class="card-title text-lg">Genel Bilgiler</h2>

      <div class="divider my-2"></div>

      <div class="grid md:grid-cols-2 gap-6">
        <div>
          <p class="text-sm opacity-60">Firma Adı</p>

          <p class="font-semibold mt-1">
            {{ company.name }}
          </p>
        </div>

        <div>
          <p class="text-sm opacity-60">Sektör</p>

          <p class="font-semibold mt-1">
            {{ company.description }}
          </p>
        </div>

        <div>
          <p class="text-sm opacity-60">Vergi No</p>

          <p class="font-semibold mt-1">1234567890</p>
        </div>

        <div>
          <p class="text-sm opacity-60">Website</p>

          <a href="#" class="link link-primary mt-1"> www.openai.com </a>
        </div>
      </div>
    </div>
  </div>
</template>
