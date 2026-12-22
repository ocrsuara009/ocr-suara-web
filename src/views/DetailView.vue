<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import DocumentViewer from '../components/DocumentViewer.vue'
import EmptyState from '../components/EmptyState.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { getSuara } from '../api.js'
import { listTitle } from '../session.js'
import { toRecord } from '../suara.js'

const props = defineProps({ id: { type: String, required: true } })

const route = useRoute()
const state = ref('loading')
const record = ref(null)
const partyVotes = computed(() => record.value.parties.reduce((sum, party) => sum + party.total, 0))
const openDocument = ref(null)

async function load() {
  const { id } = props
  state.value = 'loading'
  openDocument.value = null
  try {
    const loaded = toRecord(await getSuara(id))
    if (id !== props.id) return
    record.value = loaded
    state.value = 'ready'
    // The sections did not exist yet when the router looked for the one in the address.
    await nextTick()
    document.getElementById(route.hash.slice(1))?.scrollIntoView()
  } catch (error) {
    // Not a number, another user's, or deleted.
    if (id === props.id) state.value = [400, 403, 404, 422].includes(error.status) ? 'missing' : 'error'
  }
}
watch(() => props.id, load, { immediate: true })

const code = 'font-mono text-13 font-medium text-ink-secondary'
const columns = 'grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-start gap-x-14 gap-y-6'
</script>

<template>
  <main class="page pt-5 pb-16">
    <RouterLink to="/" class="link gap-1.5"><AppIcon name="arrowBack" />{{ listTitle }}</RouterLink>

    <p v-if="state === 'loading'" role="status" class="mt-6 text-15 text-ink-secondary">Loading the suara</p>
    <EmptyState v-else-if="state === 'error'" tag="h1" icon="error" title="This suara could not be loaded" text="Check your connection, then try again.">
      <button type="button" class="btn" @click="load"><AppIcon name="refresh" />Try again</button>
    </EmptyState>
    <EmptyState v-else-if="state === 'missing'" tag="h1" icon="inbox" title="This suara was not found" text="It may have been deleted, or it belongs to another user." />

    <template v-else>
      <div class="mt-1 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h1 class="font-display text-32 leading-[1.2] font-semibold">{{ record.tps }} &middot; {{ record.kelurahan }}</h1>
          <div class="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-14 text-ink-secondary">
            <StatusBadge :complete="record.complete" />
            <span>Submitted by <strong class="font-semibold text-ink">{{ record.by }}</strong></span>
            <span class="font-mono text-13 font-medium">{{ record.at }} WIB</span>
          </div>
        </div>
        <nav aria-label="On this page" class="flex flex-wrap gap-x-6">
          <RouterLink to="#suara" class="link underline underline-offset-3">Suara</RouterLink>
          <RouterLink to="#rincian" class="link underline underline-offset-3">Rincian suara</RouterLink>
          <RouterLink to="#berita" class="link underline underline-offset-3">Berita acara</RouterLink>
        </nav>
      </div>

      <section id="suara" class="panel mt-6 px-6 pt-5 pb-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-22 font-semibold">Suara</h2>
          <button type="button" class="btn" aria-label="Show document: suara" @click="openDocument = 0"><AppIcon name="description" />Show document</button>
        </div>
        <div class="mt-4" :class="columns">
          <table class="table-data">
            <tbody>
              <tr><th scope="row">Suara sah (V.A)</th><td class="num">{{ record.valid }}</td></tr>
              <tr><th scope="row">Suara tidak sah (V.B)</th><td class="num">{{ record.invalid }}</td></tr>
            </tbody>
            <tfoot>
              <tr><th scope="row">Suara total (V.C)</th><td class="num">{{ record.total }}</td></tr>
            </tfoot>
          </table>
          <dl class="mt-2 grid max-w-130 grid-cols-[repeat(auto-fit,minmax(min(130px,100%),1fr))] gap-x-6 gap-y-5">
            <div v-for="[label, value] in record.station" :key="label" class="flex flex-col gap-1">
              <dt class="text-13 text-ink-secondary">{{ label }}</dt>
              <dd class="text-15 font-semibold">{{ value }}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="rincian" class="mt-10">
        <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 class="font-display text-22 font-semibold">Rincian suara</h2>
          <p class="text-15 text-ink-secondary">{{ record.parties.length }} party {{ record.parties.length === 1 ? 'page' : 'pages' }}, {{ partyVotes }} votes</p>
        </div>
        <div class="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-5">
          <article v-for="(party, i) in record.parties" :key="party.id" class="panel px-4.5 pt-3.5 pb-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2">
              <h3 class="text-15 font-bold">{{ party.name }}</h3>
              <button
                type="button"
                class="-mr-2.5 inline-flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-14 font-semibold text-primary hover:bg-background"
                :aria-label="`Show document: ${party.name}`"
                @click="openDocument = i + 1"
              >
                <AppIcon name="description" :size="18" />Document
              </button>
            </div>
            <table class="table-data">
              <tbody>
                <tr><th scope="row">Suara partai (A.1)</th><td class="num">{{ party.own }}</td></tr>
                <tr v-for="(candidate, row) in party.candidates" :key="row">
                  <th scope="row">{{ candidate.name }}</th>
                  <td class="num">{{ candidate.votes }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr><th scope="row">Jumlah suara sah</th><td class="num">{{ party.total }}</td></tr>
              </tfoot>
            </table>
          </article>
        </div>
      </section>

      <section id="berita" class="panel mt-10 px-6 pt-5 pb-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-display text-22 font-semibold">Berita acara</h2>
          <button v-if="record.beritaAcara" type="button" class="btn" aria-label="Show document: berita acara" @click="openDocument = record.parties.length + 1">
            <AppIcon name="description" />Show document
          </button>
        </div>
        <div v-if="record.beritaAcara" class="mt-3" :class="columns">
          <table class="table-data">
            <thead>
              <tr>
                <th scope="col" class="w-[49%]">Voters (I and III)</th>
                <th scope="col" class="w-[17%] pl-2.5 text-right!">Laki-laki</th>
                <th scope="col" class="w-[19%] pl-2.5 text-right!">Perempuan</th>
                <th scope="col" class="w-[15%] pl-2.5 text-right!">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="[section, label, ...counts] in record.beritaAcara.voters" :key="section">
                <th scope="row"><span :class="code" class="inline-block w-13.5 max-sm:hidden">{{ section }}</span>{{ label }}</th>
                <td v-for="(count, i) in counts" :key="i" class="num">{{ count }}</td>
              </tr>
            </tbody>
          </table>
          <table class="table-data">
            <thead>
              <tr><th scope="col">Ballots, surat suara (II)</th><th scope="col" class="text-right!">Jumlah</th></tr>
            </thead>
            <tbody>
              <tr v-for="[label, count] in record.beritaAcara.ballots" :key="label">
                <th scope="row">{{ label }}</th><td class="num">{{ count }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="my-2 max-w-[75ch] text-15 leading-normal text-ink-secondary">
          Not sent yet. This suara stays a draft until its berita acara is added in the mobile app.
        </p>
      </section>

      <DocumentViewer v-if="openDocument !== null" :record="record" :start="openDocument" @close="openDocument = null" />
    </template>
  </main>
</template>
