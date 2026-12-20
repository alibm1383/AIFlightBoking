import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { travelApi } from '@/services/travel'
import { useBookingStore } from '@/stores/booking'
import { useCatalogStore } from '@/stores/catalog'
import { useAuthStore } from '@/stores/auth'
import { useTask } from '@/composables/useTask'
import type { Flight, SearchParams } from '@/types/domain'
export function useFlights() {
  const booking = useBookingStore()
  const catalog = useCatalogStore()
  const auth = useAuthStore()
  const router = useRouter()
  const search = ref({ ...booking.search })
  const flights = ref<Flight[]>([])
  const order = ref('default')
  const searched = ref(false)
  const task = useTask()
  const sorted = computed(() =>
    order.value === 'default'
      ? flights.value
      : [...flights.value].sort((a, b) =>
          order.value === 'low' ? a.price - b.price : b.price - a.price,
        ),
  )
  async function submit(value: SearchParams) {
    if (task.pending.value) return
    booking.saveSearch(value)
    searched.value = true
    await task.run(async () => {
      flights.value = []
      flights.value = await travelApi.flights(value)
    })
  }
  function select(flight: Flight) {
    booking.selectFlight(flight)
    void router.push(
      auth.role === 2 ? `/manage/flights/${flight.id}/passengers` : `/flights/${flight.id}`,
    )
  }
  onMounted(async () => {
    const results = await Promise.allSettled([catalog.loadAirports()])
    const failure = results.find((r) => r.status === 'rejected')
    if (failure?.status === 'rejected')
      task.error.value =
        failure.reason instanceof Error ? failure.reason.message : 'دریافت اطلاعات پرواز کامل نشد.'
    if (
      search.value.originAirportId &&
      search.value.destinationAirportId &&
      search.value.flightDate
    )
      await submit(search.value)
  })
  return { search, flights: sorted, order, searched, task, select, submit, auth }
}
