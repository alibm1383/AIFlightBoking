export function readSession<T>(key: string, fallback: T): T {
  try {
    const value = sessionStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}
export function writeSession(key: string, value: unknown) {
  sessionStorage.setItem(key, JSON.stringify(value))
}
export function getToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('auth_token') ||
    ''
  )
}
export function clearTokens() {
  for (const key of ['token', 'accessToken', 'auth_token', 'currentUser'])
    localStorage.removeItem(key)
  for (const key of [
    'selectedFlight',
    'selectedFlightId',
    'acceptedBookingTerms',
    'completedBooking',
    'bookingCompleted',
    'flightSearchResults',
  ])
    sessionStorage.removeItem(key)
}
export function jwtPayload(token: string): { user_id?: number | string; exp?: number } | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')), (c) =>
          c.charCodeAt(0),
        ),
      ),
    )
  } catch {
    return null
  }
}
