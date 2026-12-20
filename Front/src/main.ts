import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { useAuthStore } from '@/stores/auth'
import { useBookingStore } from '@/stores/booking'

const app = createApp(App)
app.use(createPinia())
app.use(router)
window.addEventListener('auth:expired', () => {
  useAuthStore().logout()
  const booking = useBookingStore()
  booking.selectedFlight = null
  booking.completed = null
  if (router.currentRoute.value.meta.auth)
    void router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
})
app.mount('#app')
