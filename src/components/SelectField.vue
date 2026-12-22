<script setup>
import AppIcon from './AppIcon.vue'

defineOptions({ inheritAttrs: false })
defineProps({ options: { type: Array, default: () => [] } })
const model = defineModel({ type: [String, Number], required: true })
</script>

<template>
  <span class="relative inline-block">
    <select
      v-model="model"
      v-bind="$attrs"
      class="h-11 w-full appearance-none rounded-control border border-border-input bg-surface pr-10 pl-3.5 text-14"
    >
      <slot />
      <option v-for="option in options" :key="option" :value="option">{{ option }}</option>
    </select>
    <AppIcon name="expandMore" class="pointer-events-none absolute top-3 right-3 text-ink-secondary" />
  </span>
</template>
