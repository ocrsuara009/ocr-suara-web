// Adds the security headers through Vercel's Build Output API: https://vercel.com/docs/build-output-api/configuration
// vercel.json cannot read environment variables, and Vercel rejected a vercel.ts that computed these values.
import { mkdirSync, writeFileSync } from 'node:fs'
import { securityHeaders } from './security-headers.js'

// .env files are not in git, so on Vercel these come from the project's environment variables.
for (const name of ['VITE_API_BASE_URL', 'SECURITY_HEADER_CONTENT_SECURITY_POLICY']) {
  if (!process.env[name]) throw new Error(`Missing ${name}. Add it to the Vercel project's environment variables.`)
}

const config = {
  version: 3,
  routes: [{ src: '/.*', headers: securityHeaders(process.env), continue: true }],
}

mkdirSync('.vercel/output', { recursive: true })
writeFileSync('.vercel/output/config.json', JSON.stringify(config, null, 2))
