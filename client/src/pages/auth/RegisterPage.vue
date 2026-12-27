<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthLayout from '../../layouts/AuthLayout.vue'
import { registerCompany } from '../../services/auth.service'

const router = useRouter()
const form = reactive({
  companyName: '',
  fullName: '',
  email: '',
  password: '',
  confirmation: '',
})
const busy = ref(false)
const error = ref('')

async function submit() {
  if (busy.value) return
  const bytes = new TextEncoder().encode(form.password).length
  if (bytes < 8 || bytes > 72) {
    error.value = 'Use a password of 8 to 72 UTF-8 bytes.'
    return
  }
  if (form.password !== form.confirmation) {
    error.value = 'Passwords do not match.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    await registerCompany(form)
    await router.replace({ name: 'login', query: { registered: '1' } })
  } catch (failure) {
    error.value = failure.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <AuthLayout>
    <h1>Create an account</h1>
    <p>Register your company and its first owner.</p>
    <form class="stack" @submit.prevent="submit" @input="error = ''">
      <label
        >Company name<input
          data-testid="register-company"
          v-model.trim="form.companyName"
          autocomplete="organization"
          minlength="3"
          maxlength="100"
          required
      /></label>
      <label
        >Full name<input
          data-testid="register-name"
          v-model.trim="form.fullName"
          autocomplete="name"
          minlength="3"
          maxlength="150"
          required
      /></label>
      <label
        >Email<input
          data-testid="register-email"
          v-model.trim="form.email"
          type="email"
          autocomplete="email"
          maxlength="254"
          required
      /></label>
      <label
        >Password<input
          data-testid="register-password"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          aria-describedby="password-rule"
          required
      /></label>
      <small id="password-rule">8 to 72 UTF-8 bytes.</small>
      <label
        >Confirm password<input
          data-testid="register-confirm"
          v-model="form.confirmation"
          type="password"
          autocomplete="new-password"
          required
      /></label>
      <p v-if="error" data-testid="register-error" role="alert">{{ error }}</p>
      <button class="primary" data-testid="register-submit" :disabled="busy">
        {{ busy ? 'Creating account...' : 'Create account' }}
      </button>
    </form>
    <p class="auth-link">
      Already have an account?
      <RouterLink :to="{ name: 'login' }">Sign in</RouterLink>
    </p>
  </AuthLayout>
</template>
