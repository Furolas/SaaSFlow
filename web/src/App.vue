<script setup>
import { session, can } from './api'
import { navigationError } from './main'
const links = [
  ['dashboard', 'Overview', 'dashboard.read', '▦'],
  ['customers', 'Customers', 'customers.read', '◎'],
  ['leads', 'Leads', 'leads.read', '↗'],
  ['users', 'Users', 'users.read', '♧'],
  ['subscription', 'Subscription', 'subscription.read', '▤'],
  ['profile', 'Profile', 'profile.read', '◉'],
]
</script>
<template>
  <div v-if="$route.name === 'login'" class="login-wrap"><RouterView /></div>
  <div v-else-if="session.user" class="shell">
    <aside>
      <div class="brand"><b class="mark">S</b> SaaSFlow</div>
      <nav aria-label="Workspace">
        <template v-for="[path, title, permission, icon] in links" :key="path"
          ><RouterLink
            v-if="can(permission)"
            :to="'/' + path"
            :data-testid="'nav-' + path"
            ><span aria-hidden="true">{{ icon }}</span
            >{{ title }}</RouterLink
          ></template
        >
      </nav>
    </aside>
    <main>
      <header>
        <strong>{{ session.user.companyName }}</strong
        ><RouterLink to="/profile"
          >{{ session.user.fullName }}
          <b class="avatar">{{
            session.user.fullName.slice(0, 1)
          }}</b></RouterLink
        >
      </header>
      <section class="content">
        <div v-if="navigationError" role="alert">
          {{ navigationError }}
          <button @click="$router.go(0)">Sign in again</button>
        </div>
        <RouterView v-else :key="$route.path" />
      </section>
    </main>
  </div>
</template>
