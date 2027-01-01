// Both API routes are behind the same private Sites access policy.
// The Android WebView can receive a platform-authenticated email without
// the optional user ID. Use the same namespace on both clients.
export async function owner(request:Request) {
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase()
  if (!email) return process.env.NODE_ENV === 'development' ? 'preview' : null
  const bytes = new TextEncoder().encode('zhijie-study:v1:' + email)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return 'account-' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
}
