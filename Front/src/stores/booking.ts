import { defineStore } from 'pinia'
import { ref } from 'vue'
import { readSession, writeSession } from '@/lib/storage'
import type { Flight, SearchParams, CompletedBooking } from '@/types/domain'
export const useBookingStore = defineStore('booking', () => {
  const search = ref<SearchParams>(
    readSession('flightSearchParams', {
      originAirportId: '',
      destinationAirportId: '',
      flightDate: '',
      passengers: 1,
    }),
  )
  const selectedFlight = ref<Flight | null>(readSession('selectedFlight', null))
  const storedBooking = readSession<CompletedBooking | null>('completedBooking', null)
  const completed = ref<CompletedBooking | null>(
    storedBooking && Array.isArray(storedBooking.passengers) ? storedBooking : null,
  )
  function saveSearch(params: SearchParams) {
    search.value = { ...params }
    writeSession('flightSearchParams', search.value)
  }
  function selectFlight(flight: Flight) {
    selectedFlight.value = flight
    writeSession('selectedFlight', flight)
    sessionStorage.setItem('selectedFlightId', String(flight.id))
    sessionStorage.removeItem('acceptedBookingTerms')
  }
  function complete(booking: CompletedBooking) {
    completed.value = booking
    writeSession('completedBooking', booking)
    sessionStorage.setItem('bookingCompleted', 'true')
  }
  return { search, selectedFlight, completed, saveSearch, selectFlight, complete }
})
