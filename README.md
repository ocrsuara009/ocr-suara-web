# Suara web monitor

Read-only web monitor for the OCR Suara project, built with Vue 3, Vite and Tailwind CSS 4.
It is the interface only: all data comes from `src/mock.js` and nothing is sent to a server.

```bash
npm install
npm run dev
npm test
```

Sign in with any password:

- `admin01` is an admin: every suara, plus Setting.
- `a.nugroho`, `budi01`, `d.prakoso` or `s.rahma` is a regular user: own suara only.

Add `?mock=fail` to an address to see failed requests, or `/?mock=empty` for an empty list.

## Security headers

Each `SECURITY_HEADER_*` variable is sent as a response header: by `vite.config.js` for `npm run dev` and `npm run preview`, and by `vercel-output.js` on Vercel, which runs `npm run vercel-build`.

The `.env.*` files are not in git, so add every variable from `.env.production` to the Vercel project's environment variables,
with the real API address in `VITE_API_BASE_URL`. The build stops if that address or the content security policy is missing.
