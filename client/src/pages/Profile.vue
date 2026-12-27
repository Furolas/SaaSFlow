<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { renameProfile, signOut } from '../services/account'
import { session, can } from '../stores/session'

import StatusBadge from '../components/StatusBadge.vue'
const router = useRouter()
const busy = ref(false)
const message = ref('')
const name = ref(session.user?.fullName || '')

async function submit(action) {
  busy.value = true
  message.value = ''
  try {
    if (action === 'logout') {
      await signOut()
      await router.replace('/login')
    } else {
      await renameProfile(name.value.trim())
      name.value = session.user.fullName
      message.value = 'Profile saved.'
    }
  } catch (error) {
    message.value = error.message
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <div class="account">
    <h1>Profile</h1>
    <form class="panel stack" @submit.prevent="submit()">
      <div class="identity-card">
        <span class="avatar large">{{ session.user.fullName.slice(0, 1) }}</span>
        <div><h2>{{ session.user.fullName }}</h2><p>{{ session.user.email }}</p><StatusBadge :value="session.user.role" /></div>
      </div>
      <label
        >Full name<input
          v-model="name"
          data-testid="profile-name"
          minlength="3"
          maxlength="150"
          required
          :disabled="!can('profile.update')"
      /></label>
      <button
        v-if="can('profile.update')"
        class="primary"
        :disabled="busy"
        data-testid="profile-submit"
      >
        Save changes
      </button>
    </form>
    <p data-testid="account-message" role="status">{{ message }}</p>
    <button data-testid="logout" :disabled="busy" @click="submit('logout')">
      Sign out
    </button>
  </div>
</template>
