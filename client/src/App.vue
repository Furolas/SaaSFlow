<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { session, can } from './stores/session'
import { navigationError } from './router'
import { signOut } from './services/account'
import AppIcon from './components/AppIcon.vue'
import BrandMark from './components/BrandMark.vue'

const sections = {
  Workspace: ['dashboard', 'customers', 'leads'],
  Management: ['users', 'subscription'],
}
const route = useRoute()
const router = useRouter()
const collapsed = ref(window.matchMedia('(max-width: 760px)').matches)
const menu = ref()
const accountError = ref('')
const signingOut = ref(false)
watch(
  () => route.fullPath,
  () => {
    if (menu.value) menu.value.open = false
    accountError.value = ''
  },
)
async function leave() {
  signingOut.value = true
  try {
    await signOut()
    await router.replace('/login')
  } catch (e) {
    accountError.value = e.message
  } finally {
    signingOut.value = false
  }
}
</script>
<template>
  <div v-if="$route.meta.guest" class="login-wrap"><RouterView /></div>
  <div v-else-if="session.user" class="shell" :class="{ collapsed }">
    <aside>
      <BrandMark />
      <nav id="side-nav" aria-label="Main navigation">
        <section
          v-for="(paths, group) in sections"
          :key="group"
          v-show="paths.some((path) => can(path + '.read'))"
        >
          <h2>{{ group }}</h2>
          <template v-for="path in paths" :key="path">
            <RouterLink
              v-if="can(path + '.read')"
              :to="'/' + path"
              :data-testid="'nav-' + path"
              :aria-label="path"
              :title="path"
            >
              <AppIcon :name="path" /><span>{{ path }}</span>
            </RouterLink>
          </template>
        </section>
      </nav>
      <RouterLink
        v-if="can('profile.read')"
        class="side-profile"
        data-testid="nav-profile"
        to="/profile"
        title="Profile"
        ><AppIcon name="profile" /><span>Profile</span></RouterLink
      >
    </aside>
    <main>
      <header>
        <div class="header-start">
          <button
            class="icon-button"
            aria-label="Toggle sidebar"
            aria-controls="side-nav"
            :aria-expanded="!collapsed"
            @click="collapsed = !collapsed"
          >
            <AppIcon name="menu" /></button
          ><span class="divider"></span><AppIcon name="building" /><strong>{{
            session.user.companyName
          }}</strong>
        </div>
        <details
          ref="menu"
          class="user-menu"
          @keydown.esc="menu.open = false"
          @focusout="
            !$event.currentTarget.contains($event.relatedTarget) &&
            (menu.open = false)
          "
        >
          <summary>
            <span class="avatar">{{ session.user.fullName.slice(0, 1) }}</span
            ><span>{{ session.user.fullName }}</span
            ><AppIcon name="chevron" :size="16" />
          </summary>
          <div class="menu-items">
            <RouterLink v-if="can('profile.read')" to="/profile"
              ><AppIcon name="profile" />Profile</RouterLink
            ><button :disabled="signingOut" @click="leave">
              <AppIcon name="logout" />Sign out
            </button>
          </div>
        </details>
      </header>
      <section class="content">
        <p v-if="accountError" role="alert">{{ accountError }}</p>
        <div v-if="navigationError" role="alert">
          {{ navigationError }}
          <button @click="$router.go(0)">Sign in again</button>
        </div>
        <RouterView v-else :key="$route.path" />
      </section>
    </main>
  </div>
</template>
