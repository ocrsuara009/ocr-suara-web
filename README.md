# Suara web monitor

Read-only web monitor for the OCR Suara project, built with Vue 3, Vite and Tailwind CSS 4.
All data comes from the API in `../ocr-suara-api`, at the address in `VITE_API_BASE_URL`.

```bash
npm install
npm run dev
npm test
```

Start the API first, with `http://localhost:5173` in its `CORS_ALLOW_ORIGINS`, and sign in with an account from its database.
Admins see every suara and Setting, other users only their own suara.

## Security headers

Each `SECURITY_HEADER_*` variable is sent as a response header: by `vite.config.js` for `npm run dev` and `npm run preview`, and by `vercel-output.js` on Vercel, which runs `npm run vercel-build`.

The `.env.*` files are not in git, so add every variable from `.env.production` to the Vercel project's environment variables,
with the real API address in `VITE_API_BASE_URL`. The build stops if that address or the content security policy is missing.
