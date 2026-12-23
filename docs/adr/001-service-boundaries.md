# ADR-001 – Keep two backend services behind one Vue application

**Status** · Accepted, documented retrospectively against commit `da9413d`.

## Context

A customer can search before signing in, continue to booking after login and later retrieve a ticket. Those steps cross two sets of business rules. Identity handles credentials, account state and roles. Travel handles schedules, fares, seat inventory and reservations. The browser needs both APIs during a single session.

The existing code already implements these responsibilities in different runtimes. The decision is whether to retain those boundaries as the product grows. The alternatives below describe the trade-offs visible today.

## Decision

Keep a Vue 3 and TypeScript single-page application with Pinia for shared session, catalog and booking state. Keep HTTP details in the client services so that pages can work with typed domain objects. Let the server make the final decision on access, pricing and availability.

| Responsibility | Implementation | Development routing |
| --- | --- | --- |
| Registration, login, profiles and uploaded avatars | FastAPI and SQLAlchemy | `/auth`, `/profile`, `/static`, `/uploads` to port 8000 |
| Catalog, flights, reservations and images | ASP.NET Core 9 and EF Core | `/api`, `/images` to port 5041 |

Use relative URLs through Vite on port 5173 during development. Production hosting must supply equivalent routing. FastAPI also exposes administrative routes under `/users`. The current proxy does not forward that prefix. An admin screen that needs those routes requires an explicit proxy rule and access tests.

## Alternatives and trade-offs

- **One backend runtime.** A single deployment could simplify configuration and debugging. Moving either current service would require reimplementing working endpoints and retesting their contracts.
- **Further split search, inventory and booking.** This would allow separate scaling, but seat allocation and reservation writes would cross another service boundary. The current workload provides no measured reason for that cost.
- **Separate browser origins for each API.** Direct URLs remove the development proxy but spread environment configuration and cross-origin behavior across deployments.

## Consequences

The team can change identity and travel code separately while keeping one browser session. It must still coordinate shared table changes, token claims and API response shapes. For example, the travel client accepts an empty HTTP 201 booking response. A client that assumes every success contains JSON would break that flow.

The development proxy also makes the target port significant. The launch profile defaults to 5241 while Vite expects 5041. Follow the [startup instructions](../../README.md) or explicitly override the target.

## Verification and review

Run the browser integration scenarios through Vite. Verify registration, search, booking and history across both services. Check production proxy rules separately. Revisit the boundary when deployment coupling or measured load justifies moving a responsibility. Proposed AI modules remain outside this baseline.

**Evidence** · [Architecture](../specs/ARCHITECTURE.md) · [Proxy](../../Front/vite.config.ts) · [HTTP client](../../Front/src/services/http.ts) · [Integration scenarios](../../Front/tests/integration/api.spec.ts) · [Shared database](002-shared-postgresql.md) · [Access control](003-identity-and-access.md) · [Flight service internals](004-flight-service-dependencies.md)
