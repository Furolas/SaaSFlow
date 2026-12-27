<script setup>
import BrandMark from '../components/BrandMark.vue'
</script>
<template>
  <div class="signin-layout">
    <section class="signin-cover">
      <BrandMark />
      <div class="ribbons" aria-hidden="true">
        <i v-for="n in 16" :key="n" :style="{ '--n': n }"></i>
      </div>
      <div class="cover-copy">
        <h2>Your CRM<br />workspace.</h2>
        <p>Customers, leads and teams in one place.</p>
      </div>
    </section>
    <section class="signin-form">
      <slot />
    </section>
  </div>
</template>
