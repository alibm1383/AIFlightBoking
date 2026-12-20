import { request, jsonBody } from './http'
import type {
  Airport,
  City,
  Flight,
  Booking,
  Passenger,
  PassengerRecord,
  SearchParams,
  PagedResult,
} from '@/types/domain'
export const travelApi = {
  airports: () => request<Airport[]>('travel', '/Airports'),
  airport: (id: number) => request<Airport>('travel', `/Airports/${id}`),
  cities: () => request<City[]>('travel', '/Cities'),
  flights: async (search: SearchParams): Promise<Flight[]> => {
    const query = new URLSearchParams({
      SourceId: search.originAirportId,
      DestinationId: search.destinationAirportId,
      DepartureDate: search.flightDate,
      PageSize: '100',
    })
    const flights: Flight[] = []
    for (let page = 1; ; page++) {
      query.set('PageNumber', String(page))
      const result = await request<PagedResult<Flight> | Flight[]>('travel', `/Flights?${query}`)
      // Support the former array response as well as the current paged API.
      if (Array.isArray(result)) return result
      flights.push(...result.items)
      if (flights.length >= result.totalCount || !result.items.length) return flights
    }
  },
  flight: (id: number) => request<Flight>('travel', `/Flights/${id}`),
  flightPassengers: (id: number) =>
    request<PassengerRecord[]>('travel', `/Flights/${id}/passengers`),
  bookings: (userId: number) => request<Booking[]>('travel', `/Bookings/${userId}`),
  bookingPassengers: (id: number) => request<Passenger[]>('travel', `/Bookings/${id}/passengers`),
  createBooking: (body: { userId: number; flightId: number; passengers: Passenger[] }) =>
    request<{ id?: number } | null>('travel', '/Bookings', { method: 'POST', ...jsonBody(body) }),
  createCity: (body: FormData) => request('travel', '/Cities', { method: 'POST', body }),
  createAirport: (body: FormData) => request('travel', '/Airports', { method: 'POST', body }),
  createFlight: (body: Omit<Flight, 'id'>) =>
    request('travel', '/Flights', { method: 'POST', ...jsonBody(body) }),
}
