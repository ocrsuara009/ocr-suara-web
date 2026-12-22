import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

const PREFIX = 'SECURITY_HEADER_'

export default defineConfig(({ mode }) => {
  const headers = Object.fromEntries(
    Object.entries(loadEnv(mode, import.meta.dirname, PREFIX)).map(([key, value]) => [
      key.slice(PREFIX.length).replaceAll('_', '-'),
      value,
    ]),
  )
  return {
    plugins: [vue(), tailwindcss()],
    // These cover the dev and preview servers only; the production web server must send the same headers.
    server: { headers },
    preview: { headers },
  }
})
