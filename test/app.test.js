import assert from 'node:assert/strict'
import { test } from 'node:test'
import { spell, suaraDetail, suaraFor } from '../src/mock.js'
import { passwordErrors } from '../src/password.js'
import { securityHeaders } from '../security-headers.js'

test('password rules', () => {
  assert.deepEqual(passwordErrors(['old', 'long enough', 'long enough']), ['', '', ''])
  assert.ok(passwordErrors(['', '', '']).every(Boolean))
  assert.deepEqual(passwordErrors(['old', 'long enough', 'different']).map(Boolean), [false, false, true])
  assert.equal(passwordErrors(['old', 'é'.repeat(36), 'é'.repeat(36)])[1], '')
  assert.match(passwordErrors(['old', 'é'.repeat(37), 'é'.repeat(37)])[1], /at most 72/)
})

test('users only reach their own suara', () => {
  assert.equal(suaraFor('admin01').length, 27)
  assert.ok(suaraFor('budi01').every((row) => row.by === 'budi01'))
  assert.equal(suaraDetail('budi01', '1'), undefined)
})

test('sample records match the design', () => {
  const complete = suaraDetail('admin01', '1')
  assert.equal(complete.parties.reduce((sum, party) => sum + party.total, 0), complete.valid)
  const draft = suaraDetail('admin01', '2')
  assert.equal(draft.parties.length, 2)
  assert.equal(draft.beritaAcara, null)
  assert.deepEqual([1, 11, 14, 40, 47].map(spell), ['SATU', 'SEBELAS', 'EMPAT BELAS', 'EMPAT PULUH', 'EMPAT PULUH TUJUH'])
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
