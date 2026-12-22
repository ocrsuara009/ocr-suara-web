<script setup>
import { reactive } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import EmptyState from '../components/EmptyState.vue'
import SelectField from '../components/SelectField.vue'
import { request, settings } from '../mock.js'
import { isAdmin } from '../session.js'

const rows = reactive(settings.map((setting) => ({ setting, choice: setting.value, state: 'idle' })))

const wib = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

async function save(row, choice) {
  row.choice = choice
  row.state = 'saving'
  try {
    await request()
    row.setting.value = choice
    row.setting.changed = wib.format(new Date())
    row.state = 'saved'
  } catch {
    row.choice = row.setting.value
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
    <div class="panel max-w-180 min-w-0 flex-[999_1_min(480px,100%)] divide-y divide-divider">
      <div v-for="(row, i) in rows" :key="row.setting.label" class="flex flex-wrap items-start gap-x-8 gap-y-3 px-6 py-5">
        <div class="flex-[1_1_240px] pt-0.5">
          <label :for="`setting-${i}`" class="text-15 font-semibold">{{ row.setting.label }}</label>
          <p class="mt-1 text-14 leading-[1.45] text-ink-secondary">{{ row.setting.help }}</p>
        </div>
        <div class="flex min-w-[min(240px,100%)] flex-[0_1_280px] flex-col gap-2">
          <SelectField :id="`setting-${i}`" :model-value="row.choice" :options="row.setting.options" @update:model-value="save(row, $event)" />
          <div role="status" class="min-h-5 text-13 leading-5 text-ink-secondary">
            <template v-if="row.state === 'idle'">Changed {{ row.setting.changed }} WIB</template>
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
