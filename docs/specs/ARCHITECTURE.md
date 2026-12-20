# Architecture — modular API-based design

**Decision:** Modular application with explicit API contracts. This is **not** a requirement to deploy independent microservices. Existing code need not be rewritten into new services.

## Logical layout

```text
Vue.js web client
       |
       | HTTPS/REST
       v
ASP.NET Core API (auth/RBAC, search orchestration, bookings, airlines, admin)
       |                  |                       |
       |                  | internal adapter      | internal adapter
       v                  v                       v
PostgreSQL          Local LLM runtime       Flight ranking module
(authoritative      (Persian text -> JSON)   (features -> scored IDs)
flight/booking)       [no external API]       [local trained artifact]
```

A local LLM **can** be accessed through a private local HTTP API (e.g. a model server bound to loopback or a private container network). “No API access” means no **external hosted model API**, not “no internal APIs.” The ranking module can be embedded in the application or deployed on a private sidecar/worker; this is a later implementation choice.

## Modules and responsibilities

- **Web UI:** forms for conventional and natural-language search; render flight details; show clarification/errors; navigate to checkout.
- **Application API/orchestrator:** authorization, request validation, calling local inference, canonical intent normalization, database search, strict filtering, ranking orchestration, response shaping and graceful fallback.
- **Flight/inventory module:** authoritative catalog, pricing, schedule and seat availability; no model may override it.
- **Booking/payment module:** transactional reservation, availability checks, payment simulator, ticket/history.
- **LLM adapter:** local inference configuration, constrained output, JSON parsing, schema validation and bounded retry behavior; no model credentials to booking database or payment APIs.
- **Ranker adapter:** deterministic feature transformation, model loading/versioning and score generation for **provided** candidates only.
- **Evaluation tooling:** offline extraction tests, ranking benchmarks and reproducibility logs.

## Integration with existing code

The checked repository includes `Backend_Asp.net/FlightBooking.API/Program.cs` with ASP.NET Core controllers, JWT authentication, PostgreSQL and service registration. `Application/Services/Implementations/FlightService.cs` delegates searches to a flight repository. `Domain/DTOs/SearchFlightDto.cs` currently expresses source/destination IDs, departure date and optional time/airline/price limits. `Domain/DTOs/FlightDto.cs` currently includes flight ID, route, departure/arrival, capacity, available seats and price. Add adapters and orchestration around these existing contracts instead of replacing existing search/booking. Additional flight features (such as stops or amenities) require actual data-model support before ranking can use them.

## End-to-end flow

1. UI submits Persian request (or structured search, which skips the LLM).
2. Backend authenticates as required, validates request limits and calls **local** extractor.
3. Parse/validate canonical intent JSON. Missing/ambiguous required fields produce a clarification response.
4. Resolve city/airport identifiers and timezone/date/currency normalization using controlled mappings.
5. Query authoritative flights and apply mandatory filters (including capacity) before scoring.
6. Build candidate feature vectors and ask the locally hosted ranker for numeric scores.
7. Reject scores for unknown/duplicate IDs; sort validated candidates, return a stable result including flight IDs and scores if appropriate.
8. User explicitly selects; booking service revalidates price/seats and handles checkout.

## Trust, resilience and observability

- Generated text and JSON are **untrusted**: schema allowlists, lengths, dates, numeric ranges and IDs validated server-side.
- Treat prompt injection as user input; never grant model tools or permission to issue SQL/booking/payment operations.
- No LLM output may create flights or alter inventory. Ranker only rearranges allowed candidates.
- Use internal-only networking for inference and block external model-provider egress where practicable.
- Record correlation ID, stage durations, sanitized parse errors, model/schema versions, candidate counts and fallback flags; avoid raw personal text logging by default.
- Fail safely: bounded timeouts, explicit errors and a deterministic search/sort fallback; ordinary booking works without AI.

## Deployment and boundaries

**Target:** local development and team-controlled infrastructure (e.g., Docker). Vue serves the UI, ASP.NET Core exposes the application API, PostgreSQL persists business records, and inference is local/private. Exact process/container count, model name, hardware allocation and SLA remain implementation choices. Version local model artifacts and contracts; do not commit large weights or credentials.
