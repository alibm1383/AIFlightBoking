import type { Page, Route } from '@playwright/test'
export const flight = {
  id: 11,
  airlineId: 7,
  sourceId: 1,
  destinationId: 2,
  flightNumber: 'IR-711',
  departureTime: '2027-01-15T05:30:00Z',
  arrivalTime: '2027-01-15T07:00:00Z',
  capacity: 180,
  availableSeats: 4,
  price: 5000000,
  description: 'پرواز داخلی',
}
export const airports = [
  { id: 1, name: 'مهرآباد تهران', iataCode: 'THR' },
  { id: 2, name: 'فرودگاه کیش', iataCode: 'KIH' },
]
export const passenger = {
  FirstName: 'علی',
  LastName: 'رضایی',
  NationalCode: '0013549769',
  BirthDate: '1990-01-01',
  Gender: 0,
}
export const token = (id = 3) =>
  `eyJhbGciOiJub25lIn0.${Buffer.from(JSON.stringify({ user_id: id, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')}.fixture`
export async function session(page: Page, role = 3) {
  await page.addInitScript(
    ({ token }) => {
      localStorage.setItem('token', token)
    },
    { token: token(role) },
  )
}
export async function searchSession(page: Page) {
  await page.addInitScript(() =>
    sessionStorage.setItem(
      'flightSearchParams',
      JSON.stringify({
        originAirportId: '1',
        destinationAirportId: '2',
        flightDate: '2027-01-15',
        passengers: 1,
      }),
    ),
  )
}
export async function mockApi(page: Page, role = 3) {
  const requests: { method: string; path: string; body: string | null }[] = []
  await page.route(/^http:\/\/127\.0\.0\.1:5173\/(api|auth|profile)\//, async (route: Route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname
    requests.push({ method: request.method(), path: path + url.search, body: request.postData() })
    const respond = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    if (path === '/auth/login') return respond({ access_token: token(role) })
    if (path.startsWith('/auth/register/')) return respond({ Id: role }, 201)
    if (path === '/profile/me')
      return respond({
        Id: role,
        RoleId: role,
        PhoneNumber: '09123456789',
        Email: 'ali@example.com',
        IsEmailVerified: true,
        IsPhoneVerified: false,
        ...(role === 2
          ? { AirlineDetails: { CompanyName: 'هواپیمایی آزمایشی' } }
          : role === 1
            ? { AdminDetails: { FirstName: 'مدیر', LastName: 'سامانه' } }
            : {
                CustomerDetails: {
                  FirstName: 'علی',
                  LastName: 'رضایی',
                  BirthDate: '1990-01-01',
                  Gender: 0,
                },
              }),
      })
    if (path.startsWith('/profile/')) return respond({ message: 'ok' })
    if (path === '/api/Airports' && request.method() === 'GET')
      return respond({ $values: airports })
    if (/^\/api\/Airports\/\d+$/.test(path))
      return respond(airports.find((a) => a.id === Number(path.split('/').pop())))
    if (path === '/api/Airlines') return respond([{ Id: 7, Name: 'ایران ایر' }])
    if (path === '/api/Cities' && request.method() === 'GET')
      return respond([{ Id: 1, Name: 'تهران' }])
    if (path === '/api/Flights' && request.method() === 'GET')
      return respond({
        items: [flight, { ...flight, id: 12, flightNumber: 'IR-712', price: 3000000 }],
        totalCount: 2,
        pageNumber: Number(url.searchParams.get('PageNumber') || 1),
        pageSize: Number(url.searchParams.get('PageSize') || 100),
      })
    if (/^\/api\/Flights\/\d+$/.test(path))
      return respond({ ...flight, id: Number(path.split('/').pop()) })
    if (/^\/api\/Flights\/\d+\/passengers$/.test(path)) return respond({ $values: [passenger] })
    if (path === '/api/Bookings' && request.method() === 'POST')
      return route.fulfill({ status: 201, body: '' })
    if (/^\/api\/Bookings\/\d+\/passengers$/.test(path)) return respond({ $values: [passenger] })
    if (path === '/api/Bookings' && request.method() === 'GET')
      return respond({
        $values: [
          {
            Id: 91,
            FlightNumber: 'IR-711',
            SourceId: 1,
            DestinationId: 2,
            TotalAmount: 5000000,
            BookingDate: '2027-01-15T06:00:00Z',
            PassengerCount: 1,
          },
        ],
      })
    if (
      ['/api/Cities', '/api/Airports', '/api/Flights'].includes(path) &&
      request.method() === 'POST'
    )
      return respond({ Id: 99 }, 201)
    return respond({ detail: `Unexpected endpoint ${request.method()} ${path}` }, 404)
  })
  return requests
}
