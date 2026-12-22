<script setup>
import AppIcon from './AppIcon.vue'

defineProps({ complete: Boolean })
</script>

<template>
  <span
    class="inline-flex items-center gap-1.25 rounded-full py-0.75 pr-2.5 pl-1.75 text-12 font-bold"
    :class="complete ? 'bg-complete-bg text-complete' : 'bg-draft-bg text-draft'"
  >
    <AppIcon :name="complete ? 'checkCircle' : 'schedule'" :size="15" />{{ complete ? 'Complete' : 'Draft' }}
  </span>
</template>
