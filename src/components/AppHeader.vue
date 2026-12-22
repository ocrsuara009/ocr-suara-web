<script setup>
import { ref } from 'vue'
import { signOut } from '../api.js'
import { isAdmin, username } from '../session.js'
import AppIcon from './AppIcon.vue'
import BrandMark from './BrandMark.vue'

const open = ref(false)
const toggle = ref(null)

function closeAndFocus() {
  if (!open.value) return
  open.value = false
  toggle.value.focus()
}

const item = 'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-14 font-semibold hover:bg-background'
</script>

<template>
  <header class="relative z-20 border-b border-border-subtle">
    <div class="page flex h-16 items-center justify-between gap-4">
      <RouterLink to="/" class="flex min-h-11 items-center gap-2.5">
        <BrandMark class="size-7.5 rounded-[9px]" />
        <span class="font-display text-19 font-semibold">Suara</span>
      </RouterLink>
      <div class="relative" @keydown.esc="closeAndFocus">
        <button
          ref="toggle"
          type="button"
          class="flex h-11 items-center gap-2 rounded-control pr-2 pl-3 hover:bg-surface-hover"
          :aria-expanded="open"
          aria-controls="account-menu"
          @click="open = !open"
        >
          <AppIcon name="account" class="text-ink-secondary" />
          <span class="text-14 font-semibold">{{ username }}</span>
          <AppIcon name="expandMore" class="text-ink-secondary" />
        </button>
        <div v-if="open" class="fixed inset-0 z-30" @click="open = false"></div>
        <nav
          v-show="open"
          id="account-menu"
          aria-label="Account"
          class="absolute top-12.5 right-0 z-40 w-55 rounded-xl border border-border-subtle bg-surface p-1.5 shadow-[0_14px_30px_rgba(22,24,29,0.18)]"
          @click="open = false"
        >
          <RouterLink v-if="isAdmin" to="/setting" :class="item"><AppIcon name="settings" />Setting</RouterLink>
          <RouterLink to="/change-password" :class="item"><AppIcon name="key" />Change password</RouterLink>
          <button type="button" :class="item" class="text-danger" @click="signOut"><AppIcon name="logout" />Logout</button>
        </nav>
      </div>
    </div>
  </header>
</template>
