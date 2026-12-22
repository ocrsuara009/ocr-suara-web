<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  autocomplete: { type: String, required: true },
  error: { type: String, default: '' },
})
const model = defineModel({ type: String, required: true })
const shown = ref(false)
</script>

<template>
  <div class="flex flex-col gap-2">
    <label :for="id" class="text-14 font-semibold">{{ label }}</label>
    <span class="relative block">
      <input
        :id="id"
        v-model="model"
        :type="shown ? 'text' : 'password'"
        :autocomplete="autocomplete"
        :aria-invalid="!!error"
        :aria-describedby="error ? `${id}-error` : undefined"
        class="field pr-14"
      >
      <button
        type="button"
        class="absolute top-1 right-1 flex size-11 items-center justify-center rounded-lg text-ink-secondary hover:bg-background"
        :aria-label="`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`"
        @click="shown = !shown"
      >
        <AppIcon :name="shown ? 'visibilityOff' : 'visibility'" />
      </button>
    </span>
    <span v-if="error" :id="`${id}-error`" class="flex items-start gap-1.5 text-14 leading-[1.4] text-danger">
      <AppIcon name="error" :size="18" />{{ error }}
    </span>
  </div>
</template>
