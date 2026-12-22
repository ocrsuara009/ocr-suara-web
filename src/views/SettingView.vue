<script setup>
import { ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import SelectField from '../components/SelectField.vue'
import { listSettings, saveSetting } from '../api.js'
import { isAdmin } from '../session.js'
import { wib } from '../suara.js'

const HELP = {
  'ocr-engine-suara': 'Reads photos of the suara form.',
  'ocr-engine-suara-rincian': 'Reads photos of the party pages.',
  'ocr-engine-berita-acara': 'Reads photos of the berita acara.',
  'gemini-model': 'Used by every form set to gemini.',
}

const state = ref('loading')
const rows = ref([])

async function load() {
  state.value = 'loading'
  try {
    const settings = await listSettings()
    rows.value = settings.map(({ key, title, value, updated_at }) => ({
      key,
      title,
      options: value.options,
      saved: value.value,
      choice: value.value,
      changed: wib(updated_at),
      state: 'idle',
    }))
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
if (isAdmin.value) load()

async function save(row, choice) {
  row.choice = choice
  row.state = 'saving'
  try {
    await saveSetting(row.key, choice)
    row.saved = choice
    row.state = 'saved'
  } catch {
    row.choice = row.saved
    row.state = 'failed'
  }
}
</script>

<template>
  <main v-if="isAdmin" class="page flex flex-wrap items-start gap-x-16 gap-y-7 pt-11 pb-16">
    <div class="max-w-90 flex-[1_1_280px]">
      <h1 class="font-display text-32 leading-[1.2] font-semibold">Setting</h1>
      <p class="mt-3 text-15 leading-[1.55] text-ink-secondary">Each choice is saved right away and applies to everyone's next photo.</p>
    </div>
    <div class="panel max-w-180 min-w-0 flex-[999_1_min(480px,100%)] divide-y divide-divider" :aria-busy="state === 'loading'">
      <p v-if="state === 'loading'" role="status" class="px-6 py-5 text-15 text-ink-secondary">Loading the settings</p>
      <EmptyState v-else-if="state === 'error'" icon="error" title="The settings could not be loaded" text="Check your connection, then try again.">
        <button type="button" class="btn" @click="load"><AppIcon name="refresh" />Try again</button>
      </EmptyState>
      <div v-for="row in rows" v-else :key="row.key" class="flex flex-wrap items-start gap-x-8 gap-y-3 px-6 py-5">
        <div class="flex-[1_1_240px] pt-0.5">
          <label :for="row.key" class="text-15 font-semibold">{{ row.title }}</label>
          <p class="mt-1 text-14 leading-[1.45] text-ink-secondary">{{ HELP[row.key] }}</p>
        </div>
        <div class="flex min-w-[min(240px,100%)] flex-[0_1_280px] flex-col gap-2">
          <SelectField :id="row.key" :model-value="row.choice" :options="row.options" :disabled="row.state === 'saving'" @update:model-value="save(row, $event)" />
          <div role="status" class="min-h-5 text-13 leading-5 text-ink-secondary">
            <template v-if="row.state === 'idle'">Changed {{ row.changed }} WIB</template>
            <template v-else-if="row.state === 'saving'">Saving</template>
            <span v-else-if="row.state === 'saved'" class="flex items-center gap-1.5 font-semibold text-complete"><AppIcon name="checkCircle" :size="18" />Saved</span>
            <span v-else class="flex items-start gap-1.5 font-semibold text-danger"><AppIcon name="error" :size="18" />Not saved. Choose it again.</span>
          </div>
        </div>
      </div>
    </div>
  </main>
  <main v-else class="page pt-11">
    <EmptyState tag="h1" icon="lock" title="Only admins can open Setting" text="Ask an admin if a setting needs to change.">
      <RouterLink to="/" class="btn">Go to my suara</RouterLink>
    </EmptyState>
  </main>
</template>
