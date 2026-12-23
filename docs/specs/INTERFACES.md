# API/data interfaces — implemented versus proposed

> **Never treat example AI routes or JSON as currently deployed.** The current repository does not have AI search or ranking endpoints. See [`Front/context/integration.md`](../../Front/context/integration.md) and actual controllers for current contracts.

## Current HTTP routing

| Public browser path | Current backend | Implementation |
|---|---|---|
| `/auth/*`, `/profile/*`, `/static/*`, `/uploads/*` | FastAPI identity (`:8000`) | `backend/identity-service/app/main.py`, routers |
| `/api/*`, `/images/*` | ASP.NET Core flight (`:5041`) | `backend/flight-service/FlightBooking.API/Controllers/` |
| `/users/*` | FastAPI admin service | Router exists, but **not mapped by the current Vite proxy**; clients must address routing if used. |

Development origin is `:5173`; requests are relative when `VITE_API_BASE_URL` is empty. The production reverse proxy must preserve the route mapping.

## Existing flight/booking routes and DTOs

- `GET /api/Flights`: query `SourceId`, `DestinationId`, `DepartureDate`, optional `AirlineId`, `FromTime`, `ToTime`, `MinPrice`, `MaxPrice`, `SortBy`, `PageNumber`, `PageSize` (maximum `100`). Response pages contain `items`, `totalCount`, `pageNumber`, `pageSize` after frontend response normalization. `Front/src/services/travel.ts` aggregates pages of 100.
- `GET /api/Flights/{flightId}` / `GET /api/Flights/{flightId}/passengers`; `POST /api/Flights` creates a flight.
- `GET /api/Cities`, `/api/Airports` and `/api/Airports/{id}` plus creation endpoints.
- `POST /api/Bookings`: `{ "flightId": 123, "passengers": [...] }`. Actual success is **201 with empty body**; do not assume returned booking ID, a payment or a bank receipt.
- `GET /api/Bookings` and `GET /api/Bookings/{bookingId}/passengers` provide persisted history/passenger data.
- `FlightDto`: `id`, `airlineId`, `sourceId`, `destinationId`, `flightNumber`, `departureTime`, `arrivalTime`, `capacity`, `availableSeats`, `price`, optional `description`. Stop count, fare class and amenities are **not** in this contract.
- `SearchFlightDto` does **not** accept passenger count; availability filtering must be added explicitly on the AI side.

Current monetary units are **IRR** and UI Persian dates are converted to Gregorian API dates. Departure timestamps follow an intended Tehran-local to UTC flow; verify boundary/offset handling rather than trusting LLM output. Role IDs: admin `1`, airline `2`, customer `3`. City and airport creation require an admin. Flight creation, `GET /api/Flights/airline` and flight passenger lists require an airline. The API derives ownership from the signed token and checks the owner before serving passengers. Booking requests require a signed-in user.

## Proposed AI public route — NOT IMPLEMENTED

`POST /api/v1/ai/flight-search` is an illustrative new ASP.NET Core endpoint. Exact naming and error status codes require team approval.

```json
{
  "queryText": "جمعه از تهران به کیش، کمتر از چهار میلیون تومان، ترجیحاً صبح",
  "timezone": "Asia/Tehran",
  "referenceInstant": "2026-12-20T11:00:00Z"
}
```

Example response structure (IDs fictional; values in **IRR**, no real availability implied):

```json
{
  "status": "ok",
  "schemaVersion": "1.0-draft",
  "hardConstraints": { "sourceId": 1, "destinationId": 2, "departureDate": "2026-12-25", "maxPriceIRR": 40000000, "passengerCount": 1 },
  "rankedFlights": [{ "flightId": 123, "rank": 1, "score": 0.81 }],
  "modelVersion": "unassigned"
}
```

This date is only illustrative. The application must resolve “Friday” from a real reference instant and timezone and must confirm airport IDs rather than accept LLM guesses.

## Proposed internal intent JSON — NOT IMPLEMENTED

```json
{
  "schemaVersion": "1.0-draft",
  "hardConstraints": {
    "sourceId": null,
    "destinationId": null,
    "departureDate": null,
    "passengerCount": 1,
    "maxPriceIRR": null
  },
  "preferences": {
    "departurePeriod": "morning",
    "priorityOrder": ["price", "departureTime"],
    "preferredAirlineId": null
  },
  "unresolved": ["departureDate"],
  "sourceLanguage": "fa"
}
```

`null` means unknown. Exact schema/enums and how omitted passenger count is handled are open decisions; `1` here is an illustrative default, not a proven extractor behavior.

## Proposed ranker adapter — NOT IMPLEMENTED

Input: a validated request/group ID, canonical preferences and **eligible** `FlightDto`-derived candidates. Output: one numeric score per **existing** candidate ID, no unknown IDs, no duplicates, no NaN/infinity; feature/schema version must match the model artifact. The ranker never mutates flight records.

Failure states: `clarification_required`, `validation_error`, `no_matching_flights`, `ai_unavailable`. The implementation must provide explicit, localized UX and must not run a booking from AI output.
