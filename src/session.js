import { computed, ref } from 'vue'

const ADMIN_ROLE_ID = 1

// The data of the login response, or null when signed out. Each browser tab has its own.
export const session = ref(JSON.parse(sessionStorage.getItem('session')))
export const username = computed(() => session.value?.username ?? '')
// This only decides what to show, the API checks the role itself.
export const isAdmin = computed(() => session.value?.role_id === ADMIN_ROLE_ID)
export const listTitle = computed(() => (isAdmin.value ? 'All suara' : 'My suara'))

export function saveSession(data) {
  sessionStorage.setItem('session', JSON.stringify(data))
  session.value = data
}

// The full page load also drops the previous user's records from memory.
export function endSession() {
  sessionStorage.removeItem('session')
  location.assign('/login')
}
