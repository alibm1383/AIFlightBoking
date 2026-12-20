export interface Airport {
  id: number
  name: string
  iataCode?: string
  code?: string
  cityId?: number
  imageUrl?: string
}
export interface City {
  id: number
  name: string
  imageUrl?: string
}
export interface Flight {
  id: number
  airlineId: number
  sourceId: number
  destinationId: number
  flightNumber: string
  departureTime: string
  arrivalTime: string
  capacity: number
  availableSeats: number
  price: number
  description?: string
}
export interface PagedResult<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
}
export interface SearchParams {
  originAirportId: string
  destinationAirportId: string
  flightDate: string
  passengers: number
  originName?: string
  destinationName?: string
}
export interface PersonDetails {
  firstName?: string
  lastName?: string
  birthDate?: string
  gender?: number | null
  companyName?: string
}
export interface Profile {
  id: number
  roleId: number
  phoneNumber: string
  email?: string
  imageUrl?: string
  isEmailVerified?: boolean
  isPhoneVerified?: boolean
  customerDetails?: PersonDetails
  airlineDetails?: PersonDetails
  adminDetails?: PersonDetails
}
export interface Passenger {
  firstName: string
  lastName: string
  nationalCode: string
  birthDate: string
  gender: number | '' | null
}
export interface PassengerRecord extends Passenger {
  id?: number
  phoneNumber?: string
  bookingId?: number
}
export interface Booking {
  id: number
  flightId?: number
  flightNumber?: string
  pnrCode?: string
  bookingDate?: string
  totalAmount: number
  passengerCount?: number
  status?: string | number
  sourceId?: number
  sourceAirportId?: number
  sourceCityName?: string
  sourceCity?: string
  destinationId?: number
  destinationAirportId?: number
  destinationCityName?: string
  destinationCity?: string
  flight?: Flight & {
    sourceCityName?: string
    destinationCityName?: string
    sourceCity?: string
    destinationCity?: string
  }
}
export interface CompletedBooking {
  bookingId?: number
  userId?: number
  flightId?: number
  flightNumber: string
  passengers: Passenger[]
  passengerCount: number
  ticketPrice: number
  totalAmount: number
  completedAt: string
}
