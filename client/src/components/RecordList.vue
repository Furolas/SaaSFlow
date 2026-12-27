<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { can, session } from '../stores/session'
import { listRecords, options, saveRecord } from '../services/records'
import StatusBadge from './StatusBadge.vue'
const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
const { screen } = defineProps({ screen: String })
const customer = screen === 'customers',
  lead = screen === 'leads',
  user = screen === 'users'
const title = { customers: 'Customers', leads: 'Leads', users: 'Users' }[screen]
const noun = { customers: 'customer', leads: 'lead', users: 'user' }[screen]
const statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST']
const roles =
  session.user.role === 'OWNER'
    ? ['ADMIN', 'EMPLOYEE', 'VIEWER']
    : ['EMPLOYEE', 'VIEWER']
const page = ref(0),
  result = ref(null),
  filter = ref(''),
  activeFilter = ref(''),
  busy = ref(false),
  error = ref(''),
  notice = ref('')
const modal = ref(),
  mode = ref(''),
  selected = ref(null),
  form = ref({}),
  formError = ref(''),
  saving = ref(false),
  ready = ref(false)
const customers = ref([]),
  users = ref([])
const rows = computed(() =>
  (result.value?.items || []).filter(
    (row) => !user || !filter.value || row.role === filter.value,
  ),
)
function allowed(action, row) {
  return (
    can(screen + '.' + action) &&
    (!user || !row || (roles.includes(row.role) && row.id !== session.user.id))
  )
}
async function load() {
  busy.value = true
  error.value = ''
  try {
    const query = new URLSearchParams({ page: page.value, size: 20 })
    if (activeFilter.value && !user)
      query.set(customer ? 'search' : 'status', activeFilter.value)
    result.value = await listRecords(screen, query)
    if (!result.value.items.length && page.value > 0) {
      page.value--
      await load()
    }
  } catch (e) {
    error.value = e.message
    result.value = null
  } finally {
    busy.value = false
  }
}
function changePage(offset) {
  page.value += offset
  return load()
}
function applyFilter() {
  page.value = 0
  activeFilter.value = filter.value
  load()
}
async function edit(action, row = null) {
  selected.value = row
  mode.value = action
  formError.value = ''
  ready.value = false
  form.value = customer
    ? {
        fullName: row?.fullName || '',
        email: row?.email || '',
        phone: row?.phone || '',
      }
    : lead
      ? {
          title: row?.title || '',
          customerId: row?.customerId || '',
          assignedUserId: row?.assignedUserId || '',
          estimatedValue: row?.estimatedValue ?? 0,
          status: row?.status || 'NEW',
        }
      : row
        ? { fullName: row.fullName, roleCode: row.role, active: row.active }
        : { fullName: '', roleCode: 'EMPLOYEE', email: '', password: '' }
  await nextTick()
  modal.value.showModal()
  try {
    if (lead && (action === 'edit' || action === 'create')) {
      customers.value = can('customers.read') ? await options('customers') : []
      users.value = can('users.read')
        ? (await options('users')).filter((u) => u.active)
        : [session.user]
    }
    ready.value = true
  } catch (e) {
    formError.value = e.message
  }
}
async function save() {
  saving.value = true
  formError.value = ''
  try {
    const body = { ...form.value }
    if (customer) {
      body.email = body.email || null
      body.phone = body.phone || null
    }
    if (lead) body.assignedUserId = body.assignedUserId || null
    const action = mode.value
    await saveRecord(screen, action, selected.value?.id, body)
    modal.value.close()
    notice.value =
      action === 'delete'
        ? user
          ? 'User deactivated.'
          : 'Record deleted.'
        : 'Changes saved.'
    await load()
  } catch (e) {
    formError.value = e.message
  } finally {
    saving.value = false
  }
}
onMounted(load)
</script>
<template>
  <div class="heading">
    <h1>{{ title }}</h1>
    <button
      v-if="allowed('create')"
      class="primary"
      :data-testid="screen + '-create'"
      @click="edit('create')"
    >
      + Add {{ noun }}
    </button>
  </div>
  <div class="panel">
    <form class="toolbar" @submit.prevent="applyFilter">
      <label v-if="customer"
        >Search name or email<input
          data-testid="customers-search"
          v-model="filter"
          placeholder="Search customers"
          type="search"
      /></label>
      <label v-else-if="lead"
        >Lead status<select
          v-model="filter"
          data-testid="leads-filter"
          @change="applyFilter"
        >
          <option value="">All statuses</option>
          <option v-for="s in statuses" :key="s">{{ s }}</option>
        </select></label
      >
      <label v-else
        >Role on this page<select v-model="filter" data-testid="users-filter">
          <option value="">All roles</option>
          <option
            v-for="r in ['OWNER', 'ADMIN', 'EMPLOYEE', 'VIEWER']"
            :key="r"
          >
            {{ r }}
          </option>
        </select></label
      >
      <button v-if="customer" :disabled="busy">Search</button>
    </form>
    <p v-if="notice" role="status">{{ notice }}</p>
    <p v-if="error" role="alert">
      {{ error }} <button @click="load">Retry</button>
    </p>
    <p v-else-if="busy" role="status">Loading…</p>
    <template v-else-if="result"
      ><div class="scroll">
        <table :data-testid="screen + '-table'">
          <thead>
            <tr>
              <th>{{ lead ? 'Lead' : 'Name' }}</th>
              <th>{{ lead ? 'Customer' : 'Email' }}</th>
              <th>{{ customer ? 'Phone' : lead ? 'Status' : 'Role' }}</th>
              <th v-if="!customer">{{ lead ? 'Value' : 'Status' }}</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.id"
              :data-testid="screen + '-row-' + row.id"
            >
              <td>
                <span class="person"
                  ><span v-if="user" class="avatar">{{
                    row.fullName.slice(0, 1)
                  }}</span
                  >{{ row.fullName || row.title }}</span
                >
              </td>
              <td>{{ lead ? row.customerName : row.email || '—' }}</td>
              <td>
                <template v-if="customer">{{ row.phone || '—' }}</template>
                <StatusBadge v-else :value="lead ? row.status : row.role" />
              </td>
              <td v-if="!customer">
                {{
                  lead
                    ? number.format(row.estimatedValue)
                    : row.active
                      ? 'Active'
                      : 'Inactive'
                }}
              </td>
              <td class="actions">
                <button
                  v-if="lead && allowed('update', row)"
                  :data-testid="'leads-status-' + row.id"
                  @click="edit('status', row)"
                >
                  Change status
                </button>
                <button
                  v-if="allowed('update', row)"
                  :data-testid="screen + '-edit-' + row.id"
                  @click="edit('edit', row)"
                >
                  Edit
                </button>
                <button
                  v-if="allowed('delete', row) && (!user || row.active)"
                  :data-testid="screen + '-delete-' + row.id"
                  @click="edit('delete', row)"
                >
                  {{ user ? 'Deactivate' : 'Delete' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="empty" v-if="!rows.length" :data-testid="screen + '-empty'">
        No matching {{ screen }}.
      </p>
      <footer>
        <span>{{ result.totalElements }} records</span
        ><button :disabled="page === 0" @click="changePage(-1)">Previous</button
        ><span>{{ page + 1 }} / {{ Math.max(1, result.totalPages) }}</span
        ><button
          :disabled="page + 1 >= result.totalPages"
          @click="changePage(1)"
        >
          Next
        </button>
      </footer></template
    >
  </div>
  <dialog
    ref="modal"
    aria-labelledby="editor-title"
    @cancel="saving && $event.preventDefault()"
  >
    <form class="stack" @submit.prevent="save">
      <h2 id="editor-title">
        {{
          mode === 'create'
            ? 'Add'
            : mode === 'edit'
              ? 'Edit'
              : mode === 'status'
                ? 'Change status for'
                : user
                  ? 'Deactivate'
                  : 'Delete'
        }}
        {{ noun }}
      </h2>
      <p v-if="mode === 'delete'">
        Confirm {{ user ? 'deactivation' : 'deletion' }} of
        {{ selected?.fullName || selected?.title }}?
      </p>
      <label v-else-if="mode === 'status'"
        >Status<select data-testid="field-status" v-model="form.status">
          <option v-for="s in statuses" :key="s">{{ s }}</option>
        </select></label
      >
      <template v-else>
        <label v-if="!lead"
          >Full name<input
            data-testid="field-name"
            v-model.trim="form.fullName"
            minlength="3"
            maxlength="150"
            required
        /></label>
        <label v-if="customer || (user && mode === 'create')"
          >Email<input
            data-testid="field-email"
            v-model.trim="form.email"
            type="email"
            :required="user"
            maxlength="254"
        /></label>
        <label v-if="customer"
          >Phone<input
            data-testid="field-phone"
            v-model.trim="form.phone"
            type="tel"
            minlength="10"
            maxlength="20"
        /></label>
        <template v-if="lead"
          ><label
            >Title<input
              data-testid="field-title"
              v-model.trim="form.title"
              minlength="3"
              maxlength="150"
              required
          /></label>
          <label
            >Customer<select
              v-if="can('customers.read')"
              data-testid="field-customer"
              v-model="form.customerId"
              required
            >
              <option value="">Select customer</option>
              <option v-for="c in customers" :key="c.id" :value="c.id">
                {{ c.fullName }}
              </option></select
            ><input
              v-else
              data-testid="field-customer"
              v-model="form.customerId"
              placeholder="Customer ID"
              required
          /></label>
          <label
            >Assignee<select
              v-model="form.assignedUserId"
              data-testid="field-assignee"
            >
              <option value="">Unassigned</option>
              <option v-for="u in users" :key="u.id" :value="u.id">
                {{ u.fullName }}
              </option>
            </select></label
          >
          <label
            >Estimated value<input
              data-testid="field-value"
              type="number"
              min="0"
              max="999999999999.99"
              step=".01"
              v-model.number="form.estimatedValue"
              required
          /></label>
          <label
            >Status<select data-testid="field-status" v-model="form.status">
              <option v-for="s in statuses" :key="s">{{ s }}</option>
            </select></label
          ></template
        >
        <template v-if="user"
          ><label v-if="mode === 'create'"
            >Password<input
              data-testid="field-password"
              type="password"
              v-model="form.password"
              autocomplete="new-password"
              required /></label
          ><label
            >Role<select data-testid="field-role" v-model="form.roleCode">
              <option v-for="r in roles" :key="r">{{ r }}</option>
            </select></label
          ><label v-if="mode === 'edit'"
            ><input
              type="checkbox"
              data-testid="field-active"
              v-model="form.active"
            />
            Active</label
          ></template
        >
      </template>
      <p v-if="formError" role="alert">{{ formError }}</p>
      <div class="actions">
        <button type="button" :disabled="saving" @click="modal.close()">
          Cancel</button
        ><button
          class="primary"
          data-testid="record-submit"
          :disabled="saving || !ready"
        >
          {{ mode === 'delete' ? 'Confirm' : 'Save' }}
        </button>
      </div>
    </form>
  </dialog>
</template>
