<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import BrandMark from '../components/BrandMark.vue'
import PasswordField from '../components/PasswordField.vue'
import { failureText, signIn } from '../api.js'

const router = useRouter()
const name = ref('')
const password = ref('')
const failure = ref(null)
const busy = ref(false)

async function submit() {
  if (busy.value) return
  busy.value = true
  failure.value = null
  try {
    await signIn(name.value, password.value)
    router.push({ name: 'home' })
  } catch (error) {
    failure.value = error
  } finally {
    busy.value = false
  }
}

// Handwritten digits, drawn in a 24 x 28 box.
const DIGITS = {
  0: 'M12 4C6 5 5 23 12 24C19 23 18 4 11 4',
  1: 'M8.5 9L13 4.5L12.4 24',
  2: 'M6 9.5C7 3 17.5 3 16.6 10C16 15 9 19 6 23.6C10 22.6 14 23.4 18.4 23',
  3: 'M7 6.4C10 2.6 17.6 4 16 9.2C15 12.4 12 13 9.8 13.2C15.6 13 19 17 16.4 21C13.6 25 8 24 6 20.6',
  8: 'M16.6 7C15 3 7.4 3.6 8 8.4C8.6 12.6 17.4 13.6 17.4 19C17.4 25 6.8 25.2 6.8 19.4C6.8 14.6 16.4 12.4 16.6 7',
}
const BOXES = [
  ['Suara sah', 'V.A', '208'],
  ['Suara tidak sah', 'V.B', '023'],
  ['Suara total', 'V.C', '231'],
]
</script>

<template>
  <div class="flex min-h-dvh items-stretch">
    <main class="flex min-w-0 flex-1 items-center justify-center px-6 py-12">
      <div class="flex w-full max-w-100 flex-col">
        <BrandMark class="size-14 rounded-2xl" />
        <h1 class="mt-6 font-display text-36 leading-[1.1] font-semibold">Suara</h1>
        <p class="mt-2.5 text-16 leading-normal text-ink-secondary">Sign in to check the vote forms sent from the polling stations.</p>
        <form class="mt-9 flex flex-col gap-5" @submit.prevent="submit">
          <div v-if="failure" role="alert" class="flex items-start gap-2.5 rounded-control bg-danger-bg px-3.5 py-3 text-14 leading-[1.45] text-danger-dark">
            <AppIcon name="error" class="text-danger" />
            <span v-if="failure.status === 401"><strong>Incorrect username or password.</strong> Check both fields and try again.</span>
            <span v-else>{{ failureText(failure) }}</span>
          </div>
          <div class="flex flex-col gap-2">
            <label for="username" class="text-14 font-semibold">Username</label>
            <input id="username" v-model.trim="name" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" class="field">
          </div>
          <PasswordField id="password" v-model="password" label="Password" autocomplete="current-password" />
          <button type="submit" class="btn-primary mt-2">{{ busy ? 'Signing in' : 'Sign in' }}</button>
        </form>
      </div>
    </main>
    <div
      role="img"
      aria-label="Vote boxes from a form: 208 valid votes and 23 invalid votes make 231"
      class="hidden min-w-0 flex-1 items-center justify-center bg-primary p-12 min-[900px]:flex"
    >
      <div class="flex w-full max-w-130 flex-col gap-6">
        <template v-for="[label, code, digits] in BOXES" :key="code">
          <div v-if="code === 'V.C'" class="h-0.5 bg-primary-border"></div>
          <div class="flex items-center justify-between gap-8">
            <span class="flex flex-col gap-1 text-white">
              <span class="text-20 font-semibold">{{ label }}</span>
              <span class="font-mono text-14 font-medium text-on-primary-muted">{{ code }}</span>
            </span>
            <span class="flex">
              <span
                v-for="(digit, i) in digits"
                :key="i"
                class="flex h-27 w-23 items-center justify-center border-2 border-primary-dark bg-surface not-first:border-l-0"
              >
                <svg width="66" height="78" viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path :d="DIGITS[digit]" />
                </svg>
              </span>
            </span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
