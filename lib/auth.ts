// Password login sederhana berbasis session
// Password di-hash agar tidak tersimpan plain text di kode

export const ADMIN_NAME = 'Syaifuddin Ali'

// SHA-256 hash dari password "PunyaSyaifuddinAli"
// Ganti nilai hash ini jika ingin ubah password
// Cara generate: https://emn178.github.io/online-tools/sha256.html
export const PASSWORD_HASH = '08a68435a9415efaa023004e64a7cfedd3724301cbfb7c8b553da7dd40479e62'

// Key untuk sessionStorage
export const SESSION_KEY = 'pingpro_auth'

export async function hashPassword(password: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false
  return sessionStorage.getItem(SESSION_KEY) === 'true'
}

export function logout(): void {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(SESSION_KEY)
}

export function setLoggedIn(): void {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(SESSION_KEY, 'true')
}
