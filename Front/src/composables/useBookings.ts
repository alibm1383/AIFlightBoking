import { onMounted, ref } from 'vue'
import type { Booking } from '@/types/domain'
import { travelApi } from '@/services/travel'
import { useAuthStore } from '@/stores/auth'
import { useCatalogStore } from '@/stores/catalog'
import { useTask } from './useTask'
export function useBookings() {
  const auth = useAuthStore()
  const catalog = useCatalogStore()
  const bookings = ref<Booking[]>([])
  const task = useTask()
  async function load() {
    await task.run(async () => {
      if (!auth.userId) throw new Error('شناسهٔ کاربر در دسترس نیست. دوباره وارد شوید.')
      const results = await Promise.allSettled([
        travelApi.bookings(auth.userId),
        catalog.loadAirports(),
      ])
      if (results[0].status === 'rejected') throw results[0].reason
      bookings.value = results[0].value
    })
  }
  function city(booking: Booking, side: 'source' | 'destination') {
    return side === 'source'
      ? booking.sourceCityName ||
          booking.sourceCity ||
          booking.flight?.sourceCityName ||
          booking.flight?.sourceCity ||
          catalog.airportName(
            booking.sourceId || booking.sourceAirportId || booking.flight?.sourceId,
          )
      : booking.destinationCityName ||
          booking.destinationCity ||
          booking.flight?.destinationCityName ||
          booking.flight?.destinationCity ||
          catalog.airportName(
            booking.destinationId || booking.destinationAirportId || booking.flight?.destinationId,
          )
  }
  onMounted(load)
  return { bookings, task, load, city }
}
