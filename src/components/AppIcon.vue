<script setup>
import icons from '../icons.js'

defineProps({ name: { type: String, required: true }, size: { type: Number, default: 20 } })
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="shrink-0">
    <path :d="icons[name]" />
  </svg>
</template>
