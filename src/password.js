// One message per field, empty when the field is fine: [old, new, confirm].
export function passwordErrors([old, next, confirm]) {
  let nextError = ''
  if (next.length < 8) nextError = 'Use at least 8 characters.'
  // The limit is in bytes because bcrypt ignores everything after byte 72.
  else if (new TextEncoder().encode(next).length > 72) nextError = 'Use at most 72 characters.'
  return [
    old ? '' : 'Enter your old password.',
    nextError,
    confirm && confirm === next ? '' : 'Enter the same new password in both fields.',
  ]
}
