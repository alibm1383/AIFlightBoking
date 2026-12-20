import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { accountApi } from '@/services/account'
import { clearTokens, getToken, jwtPayload } from '@/lib/storage'
import type { Profile } from '@/types/domain'
import { useBookingStore } from './booking'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(getToken())
  const profile = ref<Profile | null>(null)
  const error = ref('')
  const loading = ref(false)
  let inFlight: Promise<void> | null = null
  const isLoggedIn = computed(() => Boolean(token.value))
  const role = computed(() => profile.value?.roleId ?? null)
  const details = computed(
    () =>
      profile.value?.customerDetails ||
      profile.value?.airlineDetails ||
      profile.value?.adminDetails ||
      {},
  )
  const fullName = computed(
    () =>
      details.value.companyName ||
      [details.value.firstName, details.value.lastName].filter(Boolean).join(' ') ||
      'کاربر',
  )
  const userId = computed(
    () => Number(profile.value?.id || jwtPayload(token.value)?.user_id) || null,
  )
  function logout() {
    token.value = ''
    profile.value = null
    error.value = ''
    clearTokens()
    const booking = useBookingStore()
    booking.selectedFlight = null
    booking.completed = null
  }
  function checkSession() {
    const payload = jwtPayload(token.value)
    if (payload?.exp && payload.exp * 1000 <= Date.now()) logout()
    return Boolean(token.value)
  }
  async function loadProfile(force = false) {
    if (!checkSession() || (profile.value && !force)) return
    if (inFlight) return inFlight
    loading.value = true
    error.value = ''
    inFlight = (async () => {
      try {
        const currentToken = token.value
        const data = await accountApi.profile()
        if (!data || ![1, 2, 3].includes(data.roleId))
          throw new Error('اطلاعات نقش حساب کاربری معتبر نیست.')
        if (token.value === currentToken) profile.value = data
      } catch (e) {
        error.value = e instanceof Error ? e.message : 'دریافت حساب کاربری انجام نشد.'
      } finally {
        loading.value = false
        inFlight = null
      }
    })()
    return inFlight
  }
  async function login(mobile: string, password: string) {
    const result = await accountApi.login(mobile, password)
    if (!result.access_token) throw new Error('توکن معتبر از سرویس دریافت نشد.')
    for (const key of ['token', 'accessToken', 'auth_token', 'currentUser'])
      localStorage.removeItem(key)
    token.value = result.access_token
    localStorage.setItem('token', result.access_token)
    profile.value = null
    useBookingStore().completed = null
    sessionStorage.removeItem('completedBooking')
    sessionStorage.removeItem('bookingCompleted')
    await loadProfile()
  }
  return {
    token,
    profile,
    role,
    details,
    fullName,
    userId,
    isLoggedIn,
    error,
    loading,
    logout,
    login,
    loadProfile,
    checkSession,
  }
})
