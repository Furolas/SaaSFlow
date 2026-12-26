<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api, session, clearSession, can } from './api'
const { screen } = defineProps({ screen: String })
const router = useRouter(),
  email = ref(''),
  password = ref(''),
  name = ref(session.user?.fullName || ''),
  message = ref(''),
  busy = ref(false)
async function submit(action) {
  busy.value = true
  message.value = ''
  try {
    if (action === 'login') {
      const data = await api('/auth/login', 'POST', {
        email: email.value,
        password: password.value,
      })
      session.token = data.accessToken
      session.user = data.user
      await router.replace('/dashboard')
    } else if (action === 'logout') {
      await api('/auth/logout', 'POST')
      clearSession()
      await router.replace('/login')
    } else {
      session.user = await api('/auth/me', 'PATCH', {
        fullName: name.value.trim(),
      })
      name.value = session.user.fullName
      message.value = 'Profile saved.'
    }
  } catch (e) {
    message.value = e.message
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="account">
    <div v-if="screen === 'login'" class="brand">
      <b class="mark">S</b>SaaSFlow
    </div>
    <h1>{{ screen === 'login' ? 'Sign in' : 'Profile' }}</h1>
    <form class="panel stack" @submit.prevent="submit(screen)">
      <template v-if="screen === 'login'"
        ><label
          >Email<input
            data-testid="login-email"
            v-model="email"
            type="email"
            autocomplete="username"
            required /></label
        ><label
          >Password<input
            data-testid="login-password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required /></label
      ></template>
      <template v-else
        ><p>{{ session.user.email }} · {{ session.user.role }}</p>
        <label
          >Full name<input
            v-model="name"
            data-testid="profile-name"
            minlength="3"
            maxlength="150"
            required
            :disabled="!can('profile.update')" /></label
      ></template>
      <button
        v-if="screen === 'login' || can('profile.update')"
        class="primary"
        :disabled="busy"
        :data-testid="screen + '-submit'"
      >
        {{ screen === 'login' ? 'Sign in' : 'Save changes' }}
      </button>
    </form>
    <p data-testid="account-message" role="status">{{ message }}</p>
    <button
      v-if="screen === 'profile'"
      data-testid="logout"
      :disabled="busy"
      @click="submit('logout')"
    >
      Sign out
    </button>
  </div>
</template>
