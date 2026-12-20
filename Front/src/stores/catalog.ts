import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Airport } from '@/types/domain'
import { travelApi } from '@/services/travel'
export const useCatalogStore = defineStore('catalog', () => {
  const airports = ref<Airport[]>([])
  let airportsRequest: Promise<void> | null = null
  async function loadAirports() {
    if (airports.value.length) return
    if (airportsRequest) return airportsRequest
    airportsRequest = travelApi
      .airports()
      .then((data) => {
        airports.value = data
      })
      .finally(() => {
        airportsRequest = null
      })
    return airportsRequest
  }
  const airportName = (id?: number) =>
    airports.value.find((a) => a.id === id)?.name || (id ? `فرودگاه ${id}` : '—')
  // FlightDto exposes only AirlineId; the backend has no public airline catalog.
  const airlineName = (id: number) => `ایرلاین ${id}`
  return { airports, loadAirports, airportName, airlineName }
})
