<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { signIn } from '../services/account'

import AuthLayout from '../layouts/AuthLayout.vue'
import AppIcon from '../components/AppIcon.vue'
const route = useRoute()
const visible = ref(false)
const router = useRouter()
const busy = ref(false)
const message = ref('')
const email = ref('')
const password = ref('')

async function submit() {
  busy.value = true
  message.value = ''
  try {
    await signIn(email.value, password.value)
    const next = route.query.next
    await router.replace({
      name:
        typeof next === 'string' && next !== 'login' && router.hasRoute(next)
          ? next
          : 'dashboard',
    })
  } catch (error) {
    message.value = error.message
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <AuthLayout>
    <h1>Sign in</h1>
    <p>Use your workspace account to continue.</p>
    <p
      v-if="route.query.registered === '1'"
      data-testid="register-success"
      class="auth-success"
      role="status"
    >
      Account created. Sign in to your workspace.
    </p>
    <form class="stack" @submit.prevent="submit">
      <label
        >Email<input
          data-testid="login-email"
          v-model="email"
          type="email"
          placeholder="name@company.com"
          autocomplete="username"
          required
      /></label>
      <label
        >Password<span class="password-field"
          ><input
            data-testid="login-password"
            v-model="password"
            :type="visible ? 'text' : 'password'"
            autocomplete="current-password"
            required /><button
            type="button"
            :aria-label="visible ? 'Hide password' : 'Show password'"
            :aria-pressed="visible"
            @click="visible = !visible"
          >
            <AppIcon name="eye" /></button></span
      ></label>
      <p v-if="route.query.expired && !message" role="alert">
        Your session has expired. Sign in again.
      </p>
      <p data-testid="account-message" role="status" class="login-error">
        {{ message }}
      </p>
      <button class="primary" :disabled="busy" data-testid="login-submit">
        {{ busy ? 'Signing in...' : 'Sign in' }}
        <AppIcon name="arrow" :size="18" />
      </button>
    </form>
    <p class="auth-link">
      <RouterLink :to="{ name: 'register' }" data-testid="create-account"
        >Create an account</RouterLink
      >
    </p>
  </AuthLayout>
</template>
