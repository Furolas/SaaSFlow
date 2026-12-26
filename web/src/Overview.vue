<script setup>
import { ref, onMounted } from 'vue'
import { api, session, can } from './api'
const { screen } = defineProps({ screen: String })
const data = ref(null),
  plans = ref([]),
  busy = ref(false),
  error = ref(''),
  notice = ref('')
async function load() {
  error.value = ''
  busy.value = true
  try {
    data.value = await api('/' + screen)
    if (screen === 'subscription' && can('plans.read'))
      plans.value = await api('/plans')
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
async function switchPlan(code) {
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    data.value = await api('/subscription', 'PUT', { planCode: code })
    notice.value = 'Plan updated.'
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
onMounted(load)
</script>
<template>
  <h1>{{ screen === 'dashboard' ? 'Dashboard' : 'Subscription' }}</h1>
  <p v-if="error" role="alert">
    {{ error }} <button @click="load">Retry</button>
  </p>
  <p v-if="busy" role="status">Loading…</p>
  <p v-if="notice" role="status">{{ notice }}</p>
  <template v-if="data">
    <template v-if="screen === 'dashboard'"
      ><div class="metrics">
        <article
          v-for="[title, count] in [
            ['Customers', data.customers],
            ['Active users', data.activeUsers],
            ['Teams', data.teams],
          ]"
          :key="title"
        >
          <small>{{ title }}</small><strong>{{ count }}</strong>
        </article>
      </div>
      <div class="panel">
        <h2>Lead pipeline</h2>
        <div
          class="line"
          v-for="(count, status) in data.leadsByStatus"
          :key="status"
        >
          <span class="tag">{{ status }}</span><strong>{{ count }}</strong>
        </div>
      </div></template
    >
    <div v-else class="panel">
      <h2>Current plan</h2>
      <strong class="plan">{{ data.plan.name }}</strong>
      <div v-if="session.user.role === 'OWNER' && can('subscription.update')">
        <button
          v-for="plan in plans.filter((p) => p.code !== data.plan.code)"
          :key="plan.code"
          :data-testid="'switch-' + plan.code"
          :disabled="busy"
          @click="switchPlan(plan.code)"
        >
          Switch to {{ plan.name }}
        </button>
      </div>
    </div>
    <div class="panel">
      <h2>Quota usage</h2>
      <div class="quota" v-for="(limit, key) in data.quota" :key="key">
        <label :for="'quota-' + key">{{ key }}</label><progress
          :id="'quota-' + key"
          :value="limit.used"
          :max="limit.max"
        ></progress
        ><span>{{ limit.used }} / {{ limit.max }}</span>
      </div>
    </div></template
  >
</template>
