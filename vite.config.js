import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { securityHeaders } from './security-headers.js'

export default defineConfig(({ mode }) => {
  const headers = securityHeaders(loadEnv(mode, import.meta.dirname, ['SECURITY_HEADER_', 'VITE_']))
  return {
    plugins: [vue(), tailwindcss()],
    // These cover the dev and preview servers only; vercel-output.js covers production.
    server: { headers },
    preview: { headers },
  }
})
