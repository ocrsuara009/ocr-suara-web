<script setup>
import { reactive, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import PasswordField from '../components/PasswordField.vue'
import { changePassword, failureText } from '../api.js'
import { passwordErrors } from '../password.js'
import { username } from '../session.js'

const fields = reactive([
  { id: 'old', label: 'Old password', autocomplete: 'current-password', value: '', error: '' },
  { id: 'new', label: 'New password', autocomplete: 'new-password', value: '', error: '' },
  { id: 'confirm', label: 'Confirm new password', autocomplete: 'new-password', value: '', error: '' },
])
const done = ref(false)
const busy = ref(false)
const failure = ref(null)

async function submit() {
  if (busy.value) return
  failure.value = null
  const values = fields.map((field) => field.value)
  const errors = passwordErrors(values)
  if (!errors.some(Boolean)) {
    busy.value = true
    try {
      await changePassword(values)
      done.value = true
    } catch (error) {
      if (error.status === 403) errors[0] = 'This is not your current password. Check it and try again.'
      else failure.value = error
    } finally {
      busy.value = false
    }
  }
  fields.forEach((field, i) => (field.error = errors[i]))
  const wrong = fields.find((field) => field.error)
  if (wrong) document.getElementById(wrong.id).focus()
}
</script>

<template>
  <main class="page flex flex-wrap items-start gap-x-16 gap-y-7 pt-11 pb-16">
    <div class="max-w-90 flex-[1_1_280px] text-15 leading-[1.55] text-ink-secondary">
      <h1 class="font-display text-32 leading-[1.2] font-semibold text-ink">Change password</h1>
      <p class="mt-3">For <strong class="font-semibold text-ink">{{ username }}</strong>. Use at least 8 characters.</p>
      <p class="mt-3">Devices that are already signed in stay signed in.</p>
    </div>
    <div class="max-w-180 min-w-0 flex-[999_1_min(480px,100%)]">
      <div class="panel max-w-120 p-7">
        <div v-if="done" role="status" class="flex flex-col items-start gap-2">
          <AppIcon name="checkCircle" :size="32" class="text-complete" />
          <h2 class="mt-1 font-display text-21 font-semibold">Password changed</h2>
          <p class="text-15 leading-normal text-ink-secondary">Use your new password the next time you sign in.</p>
          <RouterLink to="/" class="btn mt-3">Go to suara</RouterLink>
        </div>
        <form v-else class="flex flex-col gap-5.5" novalidate @submit.prevent="submit">
          <div v-if="failure" role="alert" class="flex items-start gap-2.5 rounded-control bg-danger-bg px-3.5 py-3 text-14 leading-[1.45] text-danger-dark">
            <AppIcon name="error" class="text-danger" />
            <span>{{ failureText(failure) }}</span>
          </div>
          <PasswordField
            v-for="field in fields"
            :id="field.id"
            :key="field.id"
            v-model="field.value"
            :label="field.label"
            :autocomplete="field.autocomplete"
            :error="field.error"
            @update:model-value="field.error = ''"
          />
          <button type="submit" class="btn-primary mt-1">{{ busy ? 'Saving' : 'Change password' }}</button>
        </form>
      </div>
    </div>
  </main>
</template>
