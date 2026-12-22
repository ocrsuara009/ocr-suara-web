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

Each `SECURITY_HEADER_*` variable in `.env.development` and `.env.production` is sent as a response header by `npm run dev` and `npm run preview`.
The files in `dist` cannot carry headers, so the production web server must send the same ones,
with `${VITE_API_BASE_URL}` replaced by the real API address.
