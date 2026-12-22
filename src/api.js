import { endSession, saveSession, session } from './session.js'

// Failed answers throw an Error with the HTTP status. No status means that the server was not reached.
async function send(path, { token, method = 'GET', body, timeout = 20_000 } = {}) {
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(import.meta.env.VITE_API_BASE_URL + path, {
    method,
    headers,
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  })
  if (!response.ok) throw Object.assign(new Error(`${method} ${path} failed`), { status: response.status })
  return response
}

let renewal = null

async function renew() {
  try {
    const response = await send('/api/v1/auth/refresh-token', { token: session.value.refresh_token })
    const { data } = await response.json()
    saveSession({ ...session.value, ...data })
  } catch (error) {
    if (error.status === 401) endSession()
    throw error
  }
}

// Sends a request as the signed-in user. An expired access token is renewed once, also when several requests fail together.
async function authorized(path, options) {
  try {
    return await send(path, { ...options, token: session.value.access_token })
  } catch (error) {
    if (error.status !== 401) throw error
    renewal ??= renew().finally(() => (renewal = null))
    await renewal
    return send(path, { ...options, token: session.value.access_token })
  }
}

const json = async (path, options) => (await authorized(path, options)).json()
const get = async (path) => (await json(path)).data

export async function signIn(username, password) {
  const response = await send('/api/v1/auth/login', { method: 'POST', body: { username, password } })
  saveSession((await response.json()).data)
}

export async function signOut() {
  const { access_token, refresh_token } = session.value
  // Signing out has to work without the server too, the tokens then stay valid until they expire.
  await send('/api/v1/auth/logout', { method: 'POST', token: access_token, body: { refresh_token }, timeout: 5_000 }).catch(() => {})
  endSession()
}

export const changePassword = ([old_password, new_password, confirm_new_password]) =>
  json('/api/v1/auth/change-password', { method: 'PATCH', body: { old_password, new_password, confirm_new_password } })

// Empty filters are left out.
export async function listSuara(filters) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
  const { data, metadata } = await json(`/api/v1/suara?${query}`)
  return { rows: data.suara, drafts: data.draft_count, total: metadata.pagination.total_count }
}

export async function listUsers() {
  const users = []
  for (let page = 1, more = true; more; page++) {
    const { data, metadata } = await json(`/api/v1/users?limit=100&page=${page}`)
    users.push(...data)
    more = metadata.pagination.next_page
  }
  return users
}

// The suara itself only has the party totals, so every party page is loaded too.
export async function getSuara(id) {
  const suara = await get(`/api/v1/suara/${encodeURIComponent(id)}`)
  const [parties, beritaAcara] = await Promise.all([
    Promise.all(suara.suara_rincian.map((party) => get(`/api/v1/suara-rincian/${party.id}`))),
    suara.berita_acara && get(`/api/v1/berita-acara/${suara.berita_acara.id}`),
  ])
  return { suara, parties, beritaAcara }
}

export const getDocument = async (path) => (await authorized(`/static/documents/${path}`, { timeout: 60_000 })).blob()

export const listSettings = () => get('/api/v1/setting?limit=100')

export const saveSetting = (key, value) => json(`/api/v1/setting/${encodeURIComponent(key)}`, { method: 'PUT', body: { value } })

export const failureText = (error) =>
  error.status
    ? `The server returned an error (${error.status}). Try again.`
    : 'The server could not be reached. Check your connection and try again.'
