<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { getDocument } from '../api.js'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  record: { type: Object, required: true },
  // 0 is the suara form, then one per party, then the berita acara.
  start: { type: Number, required: true },
})
const emit = defineEmits(['close'])

const dialog = ref(null)
const index = ref(props.start)
const zoom = ref(1)

const documents = computed(() => {
  const { valid, invalid, total, station, parties, beritaAcara } = props.record
  const list = [
    {
      title: 'Suara',
      document: props.record.document,
      groups: [
        { title: 'Votes', rows: [['Suara sah (V.A)', valid], ['Suara tidak sah (V.B)', invalid], ['Suara total (V.C)', total]] },
        { title: 'Station', rows: station },
      ],
    },
    ...parties.map((party) => ({
      title: party.name,
      document: party.document,
      groups: [
        { rows: [['Suara partai (A.1)', party.own]] },
        { title: 'Candidates (A.2)', rows: party.candidates.map((c) => [c.name, c.votes]) },
        { title: 'Total', rows: [['Jumlah suara sah', party.total]] },
      ],
    })),
  ]
  if (beritaAcara) {
    list.push({
      title: 'Berita acara',
      document: beritaAcara.document,
      groups: [
        {
          title: 'Voters: men / women / total',
          rows: beritaAcara.voters.map(([code, label, ...counts]) => [`${code} ${label}`, counts.join(' / ')]),
        },
        { title: 'Ballots (II)', rows: beritaAcara.ballots },
      ],
    })
  }
  return list
})
const current = computed(() => documents.value[index.value])

// The photo needs the login token, so it is fetched and shown from memory.
const photo = ref('')
const failed = ref(false)
let latest = 0
function clearPhoto() {
  latest++
  URL.revokeObjectURL(photo.value)
  photo.value = ''
}
async function loadPhoto() {
  clearPhoto()
  const mine = latest
  failed.value = false
  try {
    const blob = await getDocument(current.value.document)
    if (mine === latest) photo.value = URL.createObjectURL(blob)
  } catch {
    if (mine === latest) failed.value = true
  }
}
watch(index, loadPhoto, { immediate: true })
onUnmounted(clearPhoto)

function step(by) {
  index.value = (index.value + by + documents.value.length) % documents.value.length
  zoom.value = 1
}

// The native modal dialog traps focus, closes on Escape and returns focus to the button that opened it.
onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="`${current.title}, form photo`"
    class="fixed inset-0 h-dvh max-h-none w-screen max-w-none flex-col bg-viewer text-on-viewer open:flex"
    @close="emit('close')"
  >
    <div class="flex min-h-16 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-viewer-border px-4 py-1.5">
      <button type="button" class="btn-viewer" aria-label="Close" @click="dialog.close()"><AppIcon name="close" :size="24" /></button>
      <div class="min-w-0 flex-[1_1_200px]">
        <h2 class="font-display text-18 font-semibold">{{ current.title }}</h2>
        <p class="mt-0.5 text-13 text-on-viewer-muted">{{ record.tps }} &middot; {{ record.kelurahan }}</p>
      </div>
      <div class="flex items-center">
        <button type="button" class="btn-viewer" aria-label="Zoom out" @click="zoom = Math.max(1, zoom - 0.5)"><AppIcon name="zoomOut" :size="24" /></button>
        <span class="min-w-12 text-center font-mono text-13 font-medium" aria-live="polite">{{ zoom * 100 }}%</span>
        <button type="button" class="btn-viewer" aria-label="Zoom in" @click="zoom = Math.min(3, zoom + 0.5)"><AppIcon name="zoomIn" :size="24" /></button>
      </div>
      <div class="flex items-center">
        <button type="button" class="btn-viewer" aria-label="Previous form" @click="step(-1)"><AppIcon name="chevronLeft" :size="24" /></button>
        <span class="min-w-14 text-center text-14" aria-live="polite">{{ index + 1 }} of {{ documents.length }}</span>
        <button type="button" class="btn-viewer" aria-label="Next form" @click="step(1)"><AppIcon name="chevronRight" :size="24" /></button>
      </div>
    </div>
    <!-- The key resets both scroll positions when the form changes. -->
    <div
      :key="index"
      class="min-h-0 flex-1 overflow-auto min-[900px]:grid min-[900px]:grid-cols-[minmax(0,1fr)_400px] min-[900px]:overflow-hidden"
    >
      <div class="overflow-auto overscroll-contain p-6">
        <div class="mx-auto" :style="{ width: `min(${zoom * 620}px, ${zoom * 100}%)` }">
          <img v-if="photo" :src="photo" :alt="`${current.title}, form photo`" class="h-auto w-full rounded-md">
          <div v-else role="status" class="flex aspect-[1000/1553] w-full flex-col items-center justify-center gap-3 rounded-md border border-viewer-border bg-viewer-raised text-14 text-on-viewer-muted">
            <template v-if="failed">
              The photo could not be loaded.
              <button type="button" class="btn-viewer w-auto px-3" @click="loadPhoto">Try again</button>
            </template>
            <template v-else>Loading the photo</template>
          </div>
        </div>
      </div>
      <aside class="overflow-auto overscroll-contain bg-surface px-6 pt-5 pb-8 text-ink">
        <h3 class="font-display text-20 font-semibold">Stored values</h3>
        <section v-for="group in current.groups" :key="group.title" class="mt-2 not-first-of-type:mt-5">
          <h4 v-if="group.title" class="border-b border-border-input pt-3 pb-1.5 text-13 font-bold text-ink-secondary">{{ group.title }}</h4>
          <dl>
            <div v-for="([label, value], row) in group.rows" :key="row" class="flex items-baseline justify-between gap-4 border-b border-divider py-2.25 text-14">
              <dt>{{ label }}</dt>
              <dd class="text-right font-mono font-semibold">{{ value }}</dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  </dialog>
</template>
