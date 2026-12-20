import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { travelApi } from '@/services/travel'
import { useBookingStore } from '@/stores/booking'
import { useAuthStore } from '@/stores/auth'
import { useTask } from '@/composables/useTask'
import { englishDigits } from '@/lib/format'
import { validatePassengers } from '@/lib/validation'
import type { Flight, Passenger } from '@/types/domain'
export function useBooking() {
  const route = useRoute()
  const router = useRouter()
  const auth = useAuthStore()
  const store = useBookingStore()
  const loadTask = useTask()
  const submitTask = useTask()
  const flight = ref<Flight | null>(null)
  const count = ref(1)
  const passengers = ref<Passenger[]>([])
  const maxPassengers = computed(() => Math.min(5, flight.value?.availableSeats || 0))
  const total = computed(() => (flight.value?.price || 0) * count.value)
  const flightId = computed(() =>
    Number(route.params.id || route.query.flightId || sessionStorage.getItem('selectedFlightId')),
  )
  function updatePassengers() {
    while (passengers.value.length < count.value)
      passengers.value.push({
        firstName: '',
        lastName: '',
        nationalCode: '',
        birthDate: '',
        gender: '',
      })
    passengers.value = passengers.value.slice(0, count.value)
  }
  watch(count, updatePassengers)
  async function load() {
    await loadTask.run(async () => {
      if (!auth.checkSession() || !auth.userId)
        throw new Error('نشست شما معتبر نیست. دوباره وارد شوید.')
      const data = await travelApi.flight(flightId.value)
      if (!data || data.id !== flightId.value) throw new Error('اطلاعات پرواز معتبر نیست.')
      flight.value = data
      if (maxPassengers.value < 1) throw new Error('ظرفیت این پرواز تکمیل شده است.')
      count.value = Math.max(1, Math.min(store.search.passengers, maxPassengers.value))
      updatePassengers()
    })
  }
  async function submit() {
    await submitTask.run(async () => {
      if (!flight.value || !auth.checkSession() || !auth.userId)
        throw new Error('اطلاعات پرواز یا نشست کاربری معتبر نیست.')
      if (sessionStorage.getItem('acceptedBookingTerms') !== 'true')
        throw new Error('ابتدا شرایط سفر را در مرحلهٔ قبل بپذیرید.')
      if (
        count.value < 1 ||
        count.value > maxPassengers.value ||
        passengers.value.length !== count.value
      )
        throw new Error('تعداد مسافران معتبر نیست.')
      const error = validatePassengers(passengers.value)
      if (error) throw new Error(error)
      const cleaned = passengers.value.map((p) => ({
        ...p,
        firstName: p.firstName.trim(),
        lastName: p.lastName.trim(),
        nationalCode: englishDigits(p.nationalCode),
        gender: Number(p.gender),
      }))
      const result = await travelApi.createBooking({
        userId: auth.userId,
        flightId: flight.value.id,
        passengers: cleaned,
      })
      store.complete({
        bookingId: result?.id,
        userId: auth.userId,
        flightId: flight.value.id,
        flightNumber: flight.value.flightNumber,
        passengers: cleaned,
        passengerCount: cleaned.length,
        ticketPrice: flight.value.price,
        totalAmount: total.value,
        completedAt: new Date().toISOString(),
      })
      await router.push('/booking/success')
    })
  }
  onMounted(load)
  return {
    flight,
    flightId,
    count,
    passengers,
    maxPassengers,
    total,
    loadTask,
    submitTask,
    load,
    submit,
  }
}
