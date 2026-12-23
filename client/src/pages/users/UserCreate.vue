<script setup>
import UserForm from "./components/UserForm.vue";
</script>

<template>
  <div class="page-container">
    <section class="space-y-6">
      <header>
        <h1 class="text-3xl font-bold">Yeni Çalışan</h1>

        <p class="text-base-content/60">
          Şirketinize yeni bir çalışan ekleyin.
        </p>
      </header>

      <div class="rounded-xl bg-base-100 border border-base-300 p-6">
        <UserForm />
      </div>
    </section>
  </div>
</template>
