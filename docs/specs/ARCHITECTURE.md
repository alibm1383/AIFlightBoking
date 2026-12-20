# Architecture — actual baseline and proposed AI modules

**Architecture decision:** Retain the current **two-backend, modular API-based** architecture. Do not recast the whole solution as a single ASP.NET Core backend or require new microservices.

## Current, verified logical topology

```mermaid
flowchart LR
  Browser[Browser] --> Web[Vue 3 SPA / Vite :5173]
  Web -->|/auth /profile /static /uploads| Identity[FastAPI identity :8000]
  Web -->|/api /images| Travel[ASP.NET Core 9 flight :5041]
  Identity --> DB[(Shared PostgreSQL)]
  Travel --> DB
```

In development `Front/vite.config.ts` proxies requests so the browser uses the frontend origin. `npm run dev` starts only the frontend. Production static hosting must implement the same reverse-proxy rules. FastAPI's `/users` routes are admin-oriented but the current Vite proxy does **not** list `/users`; adding that routing (if needed by UI) requires explicit verification. `Front/src/services/http.ts` adds Bearer tokens, normalizes response casing and handles empty bodies; client route guards are not a security boundary.

Code locations: `backend/identity-service/app/main.py`, its `core/modules/{auth,profile,users}/` directories, `backend/flight-service/FlightBooking.API/Controllers/`, `Application/`, `Domain/`, `Data/`, `Front/src/services/` and `Front/context/integration.md`.

## Proposed AI integration, without changing current ownership

```mermaid
flowchart TD
  UI[Vue search UI] --> FlightAPI[ASP.NET Core flight/search API]
  FlightAPI --> Search[Search orchestration module — proposed]
  Search --> LLM[Local Persian LLM adapter/runtime — proposed]
  Search --> Catalog[Flight query and hard filters]
  Catalog --> DB[(Shared PostgreSQL)]
  Catalog --> Rank[Local ranker adapter/model — proposed]
  Rank --> Search
  Search --> UI
  UI --> Booking[Existing flight booking endpoint]
  Booking --> DB
  Identity[Existing FastAPI identity] --> DB
  UI --> Identity
```

Identity remains in **FastAPI**; AI search is proposed to be orchestrated near the **flight domain** to reuse inventory/search rules. A private internal HTTP model runtime is allowed; **no external LLM APIs**. A Python model worker or in-process ranking adapter are both possible; technology and deployment topology are not yet fixed.

## Current data and API boundaries

- `SearchFlightDto`: `SourceId`, `DestinationId`, `AirlineId?`, `DepartureDate`, `FromTime?`, `ToTime?`, `MinPrice?`, `MaxPrice?`, `SortBy`, `PageNumber`, `PageSize`.
- `FlightDto`: ID, airline/route IDs, flight number, departure/arrival, capacity, available seats, price, optional description. It does **not** guarantee stops, amenities or class.
- `FlightRepository.SearchAsync` applies route/date and optional price/airline filters, orders and **paginates** before returning. It does not currently filter out sold-out flights. The AI path must filter availability and must not rank only an arbitrarily price-sorted first page.
- `BookingService.AddBookingAsync` checks current seat count, decrements availability, persists booking/PNR and invokes an SMS sender. It does not verify payment and contains a TODO for unit-of-work; race-safe atomic inventory decrement and ownership checks are not evidenced by this method.
- `BookingsController` and `FlightsController` currently have no `[Authorize]` attributes. `FlightBooking.API/Program.cs` contains `UseAuthorization()` but does not configure JWT authentication. This is a **security gap to address/verify**, not an existing protection to claim.

## Proposed AI flow

1. Frontend sends Persian text and request context to a **new, explicitly versioned** endpoint (not currently present).
2. Server calls only a **local** model, parses JSON, checks bounds/types, and resolves city/airport names against known records.
3. Required missing/ambiguous route or date yields clarification. Relative dates require a known reference instant and `Asia/Tehran` interpretation.
4. Canonical filters query actual flights; check route, date, any hard price cap, and available seats for the requested passenger count.
5. Build features from existing trustworthy fields, invoke the local ranker and reject unknown IDs/nonfinite scores.
6. Return original flight records and stable ranks. Existing booking workflow remains explicit and must recheck price/availability on submission.

## Nonfunctional and trust boundaries

- No external model-provider network calls. Do not give the LLM SQL tools, credentials or booking/payment access.
- Treat every generated field as untrusted; enforce allowlists, local IDs, response size/timeouts and logging minimization.
- Maintain separate identity and travel deployments, shared DB and API tests. Any security hardening or booking transaction change is a distinct implementation task.
- Store local model/feature/schema versions; do not commit secrets or model weights. Existing endpoints remain operational when AI is absent.
