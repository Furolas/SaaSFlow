<script setup>
import { ref, onMounted, computed } from 'vue'
import { loadDashboard } from '../services/dashboard'
import QuotaUsage from '../components/QuotaUsage.vue'
import AppIcon from '../components/AppIcon.vue'
import StatusBadge from '../components/StatusBadge.vue'
const pipeline = computed(() => Object.entries(data.value?.leadsByStatus || {}))
const total = computed(() =>
  pipeline.value.reduce((sum, [, count]) => sum + count, 0),
)
const date = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date())
const data = ref(null),
  busy = ref(false),
  error = ref('')
async function load() {
  error.value = ''
  busy.value = true
  try {
    data.value = await loadDashboard()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
onMounted(load)
</script>
<template>
  <div class="heading">
    <h1>Dashboard</h1>
    <span class="date"><AppIcon name="calendar" :size="16" />{{ date }}</span>
  </div>
  <p v-if="error" role="alert">
    {{ error }} <button @click="load">Retry</button>
  </p>
  <p v-if="busy" role="status">Loading...</p>
  <template v-if="data">
    <div class="metrics">
      <article
        v-for="[label, icon, value] in [
          ['Customers', 'customers', data.customers],
          ['Total leads', 'leads', total],
          ['Active users', 'users', data.activeUsers],
          ['Teams', 'teams', data.teams],
        ]"
        :key="icon"
      >
        <span class="metric-icon" :class="icon"><AppIcon :name="icon" /></span
        ><small>{{ label }}</small
        ><strong>{{ value.toLocaleString() }}</strong>
      </article>
    </div>
    <div class="dashboard-grid">
      <section class="panel pipeline">
        <div class="panel-title">
          <h2>Lead pipeline</h2>
          <AppIcon name="chart" />
        </div>
        <div class="pipeline-total">
          <strong>{{ total }}</strong> total leads
        </div>
        <div class="pipeline-strip" aria-hidden="true">
          <i
            v-for="[status, count] in pipeline"
            :key="status"
            :class="status.toLowerCase()"
            :style="{ flexGrow: count }"
          />
        </div>
        <div
          class="pipeline-row"
          v-for="[status, count] in pipeline"
          :key="status"
        >
          <StatusBadge :value="status" /><strong>{{ count }}</strong
          ><span>{{ total ? Math.round((count * 100) / total) : 0 }}%</span>
        </div>
      </section>
      <QuotaUsage :quota="data.quota" />
    </div>
  </template>
</template>
