<script setup>
import { computed, reactive, ref, watch } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import SelectField from '../components/SelectField.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { listSuara, listUsers } from '../api.js'
import { isAdmin, listTitle } from '../session.js'
import { tpsLabel, wib } from '../suara.js'

defineOptions({ name: 'HomeView' })

const STATUSES = [
  { label: 'All', value: '' },
  { label: 'Draft', value: 1 },
  { label: 'Complete', value: 2 },
]

const state = ref('loading')
const rows = ref([])
const total = ref(0)
const drafts = ref(0)
const users = ref([])
const filters = reactive({ status_id: '', user_id: '' })
const limit = ref(10)
const page = ref(1)

let latest = 0
async function load() {
  const current = ++latest
  state.value = 'loading'
  try {
    const list = await listSuara({ ...filters, limit: limit.value, page: page.value })
    // A newer request is on its way, for example after another filter was chosen.
    if (current !== latest) return
    rows.value = list.rows
    total.value = list.total
    drafts.value = list.drafts
    state.value = 'ready'
    // The list became shorter than the page that was open.
    if (!list.rows.length && page.value > 1) page.value = 1
  } catch {
    if (current === latest) state.value = 'error'
  }
}

async function loadUsers() {
  if (!isAdmin.value) return
  try {
    users.value = await listUsers()
  } catch {
    // The list works without this filter, and Refresh tries again.
  }
}

function refresh() {
  load()
  loadUsers()
}
refresh()

function clearFilters() {
  filters.status_id = ''
  filters.user_id = ''
}

const filtered = computed(() => filters.status_id !== '' || filters.user_id !== '')
const from = computed(() => (page.value - 1) * limit.value)
const to = computed(() => Math.min(from.value + limit.value, total.value))
watch(page, load)
watch([filters, limit], () => {
  if (page.value === 1) load()
  else page.value = 1
})

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const summary = computed(() => {
  if (state.value === 'loading') return 'Loading the list'
  if (state.value === 'error') return 'Not loaded'
  return `${count(total.value, 'form')}, ${count(drafts.value, 'draft')}`
})

// Column classes, shared by the header, the rows and the loading skeleton.
const cell = 'pr-2.5 sm:pr-4 first:pl-3.5 sm:first:pl-5'
const wide = 'max-sm:hidden'
</script>

<template>
  <main class="page pt-9 pb-14">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="font-display text-32 leading-[1.2] font-semibold">{{ listTitle }}</h1>
        <p class="mt-1.5 text-15 text-ink-secondary" aria-live="polite">{{ summary }}</p>
      </div>
      <button type="button" class="btn" @click="refresh"><AppIcon name="refresh" />Refresh</button>
    </div>

    <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div role="group" aria-label="Status" class="flex gap-0.5 rounded-control border border-border-input bg-surface p-0.75">
        <button
          v-for="status in STATUSES"
          :key="status.label"
          type="button"
          class="h-9 rounded-[7px] px-4 text-14 font-semibold"
          :class="filters.status_id === status.value ? 'bg-primary text-white' : 'hover:bg-background'"
          :aria-pressed="filters.status_id === status.value"
          @click="filters.status_id = status.value"
        >
          {{ status.label }}
        </button>
      </div>
      <div v-if="isAdmin" class="flex items-center gap-2.5">
        <label for="by" class="text-14 text-ink-secondary">Submitted by</label>
        <SelectField id="by" v-model="filters.user_id">
          <option value="">Everyone</option>
          <option v-for="user in users" :key="user.id" :value="user.id">{{ user.username }}</option>
        </SelectField>
      </div>
      <button v-if="filtered" type="button" class="h-11 rounded-control px-3 text-14 font-semibold text-primary hover:bg-surface-hover" @click="clearFilters">
        Clear filters
      </button>
    </div>

    <section aria-label="Suara" class="panel mt-4 overflow-clip" :aria-busy="state === 'loading'">
      <EmptyState v-if="state === 'error'" icon="error" title="The list could not be loaded" text="Check your connection, then try again.">
        <button type="button" class="btn" @click="refresh"><AppIcon name="refresh" />Try again</button>
      </EmptyState>
      <EmptyState v-else-if="state === 'ready' && !total && !filtered" icon="inbox" title="No suara yet" text="Forms sent from the mobile app appear here." />
      <EmptyState v-else-if="state === 'ready' && !total" icon="inbox" title="No suara match these filters" text="Try another status or another user.">
        <button type="button" class="btn" @click="clearFilters">Clear filters</button>
      </EmptyState>
      <table v-else class="table-data">
        <thead>
          <tr>
            <th scope="col" :class="cell" class="w-[16%]">TPS</th>
            <th scope="col" :class="cell" class="w-[28%]">Kelurahan / Desa</th>
            <th scope="col" :class="cell" class="w-[15%]">Status</th>
            <th v-if="isAdmin" scope="col" :class="[cell, wide]" class="w-[17%]">Submitted by</th>
            <th scope="col" :class="[cell, wide]" class="w-[20%]">Submitted (WIB)</th>
            <td :class="[cell, wide]" class="w-[4%] border-border-subtle!"></td>
          </tr>
        </thead>
        <tbody v-if="state === 'loading'">
          <tr v-for="n in 10" :key="n">
            <td v-for="column in isAdmin ? 6 : 5" :key="column" :class="[cell, column > 3 && wide]" class="py-3.5!">
              <span class="block h-3.5 w-3/5 rounded-sm bg-draft-bg"></span>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="row in rows" :key="row.id" class="relative *:py-3.5! hover:*:bg-surface-hover">
            <td :class="cell">
              <RouterLink
                :to="{ name: 'detail', params: { id: row.id } }"
                class="font-bold whitespace-nowrap after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary"
              >
                {{ tpsLabel(row.nomor_tps) }}
              </RouterLink>
            </td>
            <td :class="cell">
              {{ row.kelurahan_desa }}
              <span class="mt-0.5 block text-13 whitespace-nowrap text-ink-secondary sm:hidden">{{ wib(row.created_at) }}</span>
            </td>
            <td :class="cell"><StatusBadge :complete="row.status_id === 2" /></td>
            <td v-if="isAdmin" :class="[cell, wide]">{{ row.submitted_by }}</td>
            <td :class="[cell, wide]" class="font-mono text-13 font-medium! text-ink-secondary">{{ wib(row.created_at) }}</td>
            <td :class="[cell, wide]"><AppIcon name="chevronRight" class="text-ink-secondary" /></td>
          </tr>
        </tbody>
      </table>
    </section>

    <nav v-if="state !== 'error' && total" aria-label="Pages" class="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-14 text-ink-secondary">
      <div class="flex items-center gap-2.5">
        <label for="limit">Rows per page</label>
        <SelectField id="limit" v-model="limit" :options="[10, 25, 50, 100]" class="text-ink" />
      </div>
      <div class="flex items-center gap-2 text-ink">
        <span class="mr-2 text-ink-secondary" aria-live="polite">{{ from + 1 }}&ndash;{{ to }} of {{ total }}</span>
        <button type="button" class="btn w-11 px-0 disabled:opacity-40" aria-label="Previous page" :disabled="page === 1" @click="page--">
          <AppIcon name="chevronLeft" :size="22" />
        </button>
        <button type="button" class="btn w-11 px-0 disabled:opacity-40" aria-label="Next page" :disabled="to >= total" @click="page++">
          <AppIcon name="chevronRight" :size="22" />
        </button>
      </div>
    </nav>
  </main>
</template>
