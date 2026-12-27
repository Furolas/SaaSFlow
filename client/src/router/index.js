import { ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { session, can } from '../stores/session'
import { loadProfile } from '../services/account'
import Login from '../pages/Login.vue'
import Dashboard from '../pages/Dashboard.vue'
import Customers from '../pages/Customers.vue'
import Leads from '../pages/Leads.vue'
import Users from '../pages/Users.vue'
import Subscription from '../pages/Subscription.vue'
import Profile from '../pages/Profile.vue'

import RegisterPage from '../pages/auth/RegisterPage.vue'

const views = {
  register: RegisterPage,
  login: Login,
  dashboard: Dashboard,
  customers: Customers,
  leads: Leads,
  users: Users,
  subscription: Subscription,
  profile: Profile,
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
      meta: { guest: name === 'login' || name === 'register' },
    })),
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})
router.beforeEach(async (to) => {
  navigationError.value = ''
  if (to.meta.guest) return session.token ? '/dashboard' : true
  if (!session.token) return { name: 'login', query: { next: to.name } }
  try {
    await loadProfile()
  } catch (error) {
    if (!session.token)
      return { name: 'login', query: { expired: '1', next: to.name } }
    navigationError.value = error.message
    return true
  }
  return can(permissions[to.name]) || '/profile'
})
window.addEventListener('session-expired', () =>
  router.replace({
    name: 'login',
    query: { expired: '1', next: router.currentRoute.value.name },
  }),
)
