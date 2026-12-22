const PREFIX = 'SECURITY_HEADER_'

// SECURITY_HEADER_X_FRAME_OPTIONS becomes X-FRAME-OPTIONS, and so on.
export const securityHeaders = (env) =>
  Object.fromEntries(
    Object.entries(env)
      .filter(([key]) => key.startsWith(PREFIX))
      .map(([key, value]) => [
        key.slice(PREFIX.length).replaceAll('_', '-'),
        // Vite fills this in for .env files, but Vercel keeps it as plain text.
        value.replaceAll('${VITE_API_BASE_URL}', env.VITE_API_BASE_URL),
      ]),
  )
