import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { travelApi } from '@/services/travel'
import { useTask } from '@/composables/useTask'
import { useBookingStore } from '@/stores/booking'
import { useCatalogStore } from '@/stores/catalog'
import type { Flight } from '@/types/domain'
export function useFlightDetail() {
  const route = useRoute()
  const task = useTask()
  const flight = ref<Flight | null>(null)
  const booking = useBookingStore()
  const catalog = useCatalogStore()
  const flightId = computed(() =>
    Number(route.params.id || route.query.flightId || sessionStorage.getItem('selectedFlightId')),
  )
  async function load() {
    await task.run(async () => {
      flight.value = null
      if (!Number.isInteger(flightId.value) || flightId.value <= 0)
        throw new Error('شناسه پرواز معتبر نیست. دوباره پرواز را انتخاب کنید.')
      const result = await travelApi.flight(flightId.value)
      if (!result || result.id !== flightId.value) throw new Error('اطلاعات پرواز معتبر نیست.')
      flight.value = result
      booking.selectFlight(result)
      const airports = await Promise.allSettled([
        travelApi.airport(result.sourceId),
        travelApi.airport(result.destinationId),
      ])
      for (const airport of airports)
        if (
          airport.status === 'fulfilled' &&
          !catalog.airports.some((a) => a.id === airport.value.id)
        )
          catalog.airports.push(airport.value)
      if (airports.every((a) => a.status === 'rejected'))
        throw new Error('دریافت اطلاعات فرودگاه‌ها انجام نشد.')
    })
  }
  onMounted(load)
  return { flight, flightId, task, load }
}
