import { computed, ref } from 'vue'

// shortcut: a mock session with no real access control, replace when the login API is connected.
export const username = ref(sessionStorage.getItem('username') ?? '')
export const isAdmin = computed(() => username.value === 'admin01')
export const listTitle = computed(() => (isAdmin.value ? 'All suara' : 'My suara'))

export function signIn(name) {
  sessionStorage.setItem('username', name)
  username.value = name
}

// The full page load also drops the previous user's records from memory.
export function signOut() {
  sessionStorage.removeItem('username')
  location.assign('/login')
}
