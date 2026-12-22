import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'vite'
import { passwordErrors } from '../src/password.js'
import { toRecord, tpsLabel, wib } from '../src/suara.js'
import { securityHeaders } from '../security-headers.js'

test('password rules', () => {
  assert.deepEqual(passwordErrors(['old', 'long enough', 'long enough']), ['', '', ''])
  assert.ok(passwordErrors(['', '', '']).every(Boolean))
  assert.deepEqual(passwordErrors(['old', 'long enough', 'different']).map(Boolean), [false, false, true])
  assert.equal(passwordErrors(['old', 'é'.repeat(36), 'é'.repeat(36)])[1], '')
  assert.match(passwordErrors(['old', 'é'.repeat(37), 'é'.repeat(37)])[1], /at most 72/)
})

test('API answers become a record', () => {
  const suara = {
    status_id: 1, submitted_by: 'budi01', created_at: '2026-09-18T18:30:00Z', document_filename: 'a.jpg',
    kecamatan: 'BUNGURSARI', kelurahan_desa: 'SUKAJAYA', daerah_pemilihan: '', nomor_tps: '001 (SATU)', ditetapkan_di: '',
    tanggal: 14, bulan: 2, tahun: 2024, suara_sah: 208, suara_tidak_sah: 23, suara_total: 231,
  }
  const party = {
    id: 40, document_filename: 'b.jpg', jumlah_suara_sah: 57,
    suara_partai: { nama_partai: '', jumlah_suara: 45 }, suara_calon: [{ nama_calon: '1 CONTOH', jumlah_suara: 12 }],
  }
  const draft = toRecord({ suara, parties: [party], beritaAcara: null })
  assert.equal(draft.tps, 'TPS 001')
  assert.equal(draft.complete, false)
  assert.equal(draft.beritaAcara, null)
  assert.equal(draft.parties[0].document, 'suara-rincian/b.jpg')
  assert.deepEqual(draft.parties[0].candidates, [{ name: '1 CONTOH', votes: 12 }])
  assert.deepEqual(draft.station.slice(4), [['Ditetapkan di', 'Not known'], ['Tanggal', '14 Februari 2024']])

  const voters = (jumlah) => ({ laki_laki: 1, perempuan: 2, jumlah })
  const complete = toRecord({
    suara: { ...suara, status_id: 2, tanggal: 0, bulan: 0, tahun: 0 },
    parties: [],
    beritaAcara: {
      document_filename: 'c.jpg', data_pemilih: voters(1), data_pemilih_dpt: voters(2), data_pemilih_dptb: voters(3), data_pemilih_dpk: voters(4),
      jumlah_pengguna_suara: voters(5), data_pemilih_difabel: voters(6),
      data_penggunaan: { diterima: 273, digunakan: 231, dikembalikan: 0, tidak_terpakai: 42 },
    },
  })
  assert.equal(complete.station[5][1], 'Not known')
  assert.deepEqual(complete.beritaAcara.voters.map((row) => row[4]), [1, 2, 3, 4, 5, 6])
  assert.deepEqual(complete.beritaAcara.ballots.map((row) => row[1]), [273, 231, 0, 42])

  assert.equal(tpsLabel(''), 'TPS not known')
  assert.match(wib('2026-09-18T18:30:00Z'), /^19 Sept? 2026, 01:30$/)
})

test('an expired login is renewed once, or ended', async (t) => {
  const stored = new Map([['session', JSON.stringify({ access_token: 'old', refresh_token: 'refresh' })]])
  const visited = []
  const stub = (name, value) => {
    const original = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
    t.after(() => (original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name]))
  }
  stub('sessionStorage', {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => stored.set(key, value),
    removeItem: (key) => stored.delete(key),
  })
  stub('location', { assign: (path) => visited.push(path) })
  let accepted = 'new'
  let renewals = 0
  stub('fetch', async (url, { headers }) => {
    if (url.endsWith('/refresh-token')) {
      renewals++
      assert.equal(headers.Authorization, 'Bearer refresh')
      return accepted ? Response.json({ data: { access_token: 'new' } }) : new Response('', { status: 401 })
    }
    return headers.Authorization === `Bearer ${accepted}` ? Response.json({ data: [] }) : new Response('', { status: 401 })
  })

  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' })
  t.after(() => vite.close())
  const { listSettings } = await vite.ssrLoadModule('/src/api.js')

  assert.deepEqual(await Promise.all([listSettings(), listSettings()]), [[], []])
  assert.equal(renewals, 1)
  assert.deepEqual(JSON.parse(stored.get('session')), { access_token: 'new', refresh_token: 'refresh' })

  accepted = ''
  await assert.rejects(listSettings(), { status: 401 })
  assert.equal(stored.has('session'), false)
  assert.deepEqual(visited, ['/login'])
})

test('security headers come from prefixed variables', () => {
  const env = {
    HOME: '/',
    VITE_API_BASE_URL: 'https://api.test',
    SECURITY_HEADER_X_FRAME_OPTIONS: 'DENY',
    SECURITY_HEADER_CONTENT_SECURITY_POLICY: "connect-src 'self' ${VITE_API_BASE_URL};",
  }
  assert.deepEqual(securityHeaders(env), {
    'X-FRAME-OPTIONS': 'DENY',
    'CONTENT-SECURITY-POLICY': "connect-src 'self' https://api.test;",
  })
})
