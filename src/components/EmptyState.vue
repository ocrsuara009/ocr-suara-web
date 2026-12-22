<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  icon: { type: String, required: true },
  title: { type: String, required: true },
  text: { type: String, required: true },
  tag: { type: String, default: 'h2' },
})
</script>

<template>
  <div class="flex flex-col items-center gap-2 px-6 py-18 text-center">
    <AppIcon :name="icon" :size="32" class="text-ink-secondary" />
    <component :is="tag" class="mt-2 font-display text-20 font-semibold">{{ title }}</component>
    <p class="max-w-[44ch] text-15 leading-normal text-ink-secondary">{{ text }}</p>
    <div class="mt-3 empty:hidden"><slot /></div>
  </div>
</template>
