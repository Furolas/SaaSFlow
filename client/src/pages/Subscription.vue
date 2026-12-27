<script setup>
import { ref, onMounted } from 'vue'
import { session, can } from '../stores/session'
import {
  loadSubscription,
  listPlans,
  changePlan,
} from '../services/subscription'
import QuotaUsage from '../components/QuotaUsage.vue'
const data = ref(null),
  plans = ref([]),
  busy = ref(false),
  error = ref(''),
  notice = ref('')
async function load() {
  error.value = ''
  busy.value = true
  try {
    data.value = await loadSubscription()
    if (can('plans.read')) plans.value = await listPlans()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
async function switchPlan(code) {
  if (!window.confirm('Switch your workspace to the ' + code + ' plan?')) return
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    data.value = await changePlan(code)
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
  <h1>Subscription</h1>
  <p v-if="error" role="alert">
    {{ error }} <button @click="load">Retry</button>
  </p>
  <p v-if="busy" role="status">Loading…</p>
  <p v-if="notice" role="status">{{ notice }}</p>
  <template v-if="data">
    <div class="plans">
      <article
        v-for="plan in plans.length ? plans : [data.plan]"
        :key="plan.code"
        class="panel plan-card"
        :class="{ current: plan.code === data.plan.code }"
      >
        <div class="panel-title">
          <strong class="plan">{{ plan.name }}</strong
          ><span v-if="plan.code === data.plan.code" class="badge owner"
            >Current plan</span
          >
        </div>
        <dl>
          <template
            v-for="[label, limit] in [
              ['Users', plan.maxUsers],
              ['Customers', plan.maxCustomers],
              ['Leads', plan.maxLeads],
              ['Teams', plan.maxTeams],
            ]"
            :key="label"
            ><dt>{{ label }}</dt>
            <dd>{{ limit }}</dd></template
          >
        </dl>
        <button
          v-if="
            plan.code !== data.plan.code &&
            session.user.role === 'OWNER' &&
            can('subscription.update')
          "
          class="primary"
          :data-testid="'switch-' + plan.code"
          :disabled="busy"
          @click="switchPlan(plan.code)"
        >
          Switch to {{ plan.name }}
        </button>
      </article>
    </div>
    <QuotaUsage :quota="data.quota" />
  </template>
</template>
