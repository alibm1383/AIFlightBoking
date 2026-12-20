# AI Flight Booking — specification index

**Updated:** 2026-12-20. **Status:** target specification reconciled with the `main` branch of `alibm1383/AIFlightBoking`. Documentation is not evidence that planned AI components exist.

## Sources of truth

- **Current behavior:** repository source code and root [`README.md`](../../README.md), especially `Front/context/integration.md`. When those disagree, inspect the relevant code and tests before claiming behavior.
- **AI target scope:** revised project proposal (`N.docx`) and subsequent decisions: Persian natural-language search, learned ranking, **local inference**, and modular API-based integration.
- **Historical context:** old Vision/SRS apply only where not superseded.
- **Deferred:** training dataset and label design; do not treat AirDialogue as irrevocably selected. `INTERFACES.md` is **proposed**, not a description of deployed AI endpoints.

## Document map

- [VISION.md](VISION.md) — product goal, actors and what is current versus planned.
- [SRS.md](SRS.md) — current baseline and numbered target requirements.
- [ARCHITECTURE.md](ARCHITECTURE.md) — actual two-service system and proposed local AI integration.
- [AI_SPEC.md](AI_SPEC.md) — local Persian intent extraction, flight ranking and evaluation.
- [INTERFACES.md](INTERFACES.md) — actual routes/data shapes and clearly labeled proposed AI contracts.
- [VERIFICATION.md](VERIFICATION.md) — existing tests, AI acceptance plan and unresolved implementation gaps.

## Current implementation snapshot

- `Front/`: Vue 3/TypeScript/Vite/Pinia SPA, Persian RTL, browser entry via Vite `:5173` in development.
- `backend/identity-service/`: FastAPI for `/auth`, `/profile`, admin `/users`; SQLAlchemy/JWT.
- `backend/flight-service/`: ASP.NET Core 9 for `/api` flights/bookings/cities/airports, EF Core.
- Shared PostgreSQL; Vite reverse-proxies requests to both backends. Production hosting must recreate the equivalent routing.
- Current flight search is structured, with pagination. Booking persists passengers, reduces availability and generates PNR. The application does **not** integrate a bank payment gateway; printable ticket/history UI is not proof of payment processing.
- AI extraction, local model serving, AI search orchestration and learned ranking are **not implemented**.

## Key technical caution

Existing flight controllers and `Program.cs` do not establish end-to-end authorization for all flight/booking routes. `FlightsController` and `BookingsController` have no `[Authorize]` annotations and `Program.cs` calls `UseAuthorization()` without a corresponding authentication setup. Treat server-side identity/ownership enforcement and atomic booking as work to verify/fix, not accomplished properties.

Current records use **IRR (rials)**, while the Persian UI may mention tomans; conversion must be explicit. Dates presented in the Persian calendar are converted for the API, and local-time/UTC handling requires verified consistency. These are integration constraints, not LLM decisions.
