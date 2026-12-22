import { securityHeaders } from './security-headers.js'

// .env files are not in git, so on Vercel these come from the project's environment variables.
for (const name of ['VITE_API_BASE_URL', 'SECURITY_HEADER_CONTENT_SECURITY_POLICY']) {
  if (!process.env[name]) throw new Error(`Missing ${name}. Add it to the Vercel project's environment variables.`)
}

export const config = {
  framework: 'vite',
  headers: [
    {
      source: '/(.*)',
      headers: Object.entries(securityHeaders(process.env)).map(([key, value]) => ({ key, value })),
    },
  ],
  // Pages such as /suara/1 exist only in the browser's router. Real files are still served first.
  rewrites: [{ source: '/(.*)', destination: '/index.html' }],
}
