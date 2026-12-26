import { createApp, ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { api, session, can } from './api'
import App from './App.vue'
import Account from './Account.vue'
import Records from './Records.vue'
import Overview from './Overview.vue'
import './style.css'

const views = {
  login: Account,
  dashboard: Overview,
  customers: Records,
  leads: Records,
  users: Records,
  subscription: Overview,
  profile: Account,
}
const permissions = {
  dashboard: 'dashboard.read',
  customers: 'customers.read',
  leads: 'leads.read',
  users: 'users.read',
  subscription: 'subscription.read',
  profile: 'profile.read',
}
export const navigationError = ref('')
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...Object.entries(views).map(([name, component]) => ({
      path: '/' + name,
      name,
      component,
      props: { screen: name },
    })),
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})
router.beforeEach(async (to) => {
  navigationError.value = ''
  if (to.name === 'login') return session.token ? '/dashboard' : true
  if (!session.token) return '/login'
  try {
    session.user = await api('/auth/me')
  } catch (error) {
    if (!session.token) return '/login'
    navigationError.value = error.message
    return true
  }
  return can(permissions[to.name]) || '/profile'
})
window.addEventListener('session-expired', () => router.replace('/login'))
createApp(App).use(router).mount('#app')
