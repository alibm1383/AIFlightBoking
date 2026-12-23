# Change log

Record the task, resulting behavior, validation evidence, and relevant limits with each change.

## API-002 — Authenticated travel requests

Use the signed-in booking history and omit owner IDs from create requests. Type checking, 8 mocked browser tests and 10 ASP.NET unit tests passed. All 8 protected routes returned 401 without a token. Authenticated database integration was not run.

## December 20, 2026 — Project documentation and naming (DOC-001)

- Added an English repository README covering structure, installation, configuration, API contracts, testing, deployment notes, troubleshooting, and screenshots of actual source excerpts.
- Rewrote the frontend README and active context documents around the current application structure and contracts.
- Unified project branding, page metadata, static asset paths, fixture names, and explanatory interface text. Routes, API contracts, and booking capabilities are preserved.
- Added an identity configuration example and ignore rules for local environment files, dependencies, caches, and build output.
- Validation: the production build and all 8 browser regression tests passed (32.7 seconds). Relative documentation links/images resolve; all three source screenshots were inspected. The manual preview was refreshed after moving static assets, and its product mark and banner load without request failures. The full formatting check continues to flag only the pre-existing `TravelTerms.vue` formatting issue; that unrelated component was preserved.

## December 20, 2026 — Real API integration (API-001, UI-012)

- Adapted flight search to paginated responses, aggregating pages of up to 100 items for the existing result list and sorting.
- Removed the nonexistent public airline catalog request and retained airline-ID fallback labels.
- Added the flight-image proxy and image fields to the location types. Regression fixtures exercise paginated results and empty `201` booking responses.
- Added an isolated PostgreSQL and real-service browser integration runner. It uses actual identity code and flight controllers/services/repositories; the C# bootstrap disables SMS.
- Added the required Argon2 dependency to identity requirements and corrected a profile test to use `/profile/me`.
- Verified 4 real-service browser scenarios, 34 identity API tests, 8 controlled browser tests, and the frontend production build. Scenarios cover two-page search, persisted booking/passengers, seat reduction, ticket history, profile/avatar/password flows, error handling, image uploads, and flight creation.
- Production startup, migration execution, and actual SMS delivery were not part of that integration suite. The booking DTO does not supply a booking date; the interface does not invent one.
- The integration runner removes its database, uploads, build artifacts, and processes after execution. Normal development data is not used by the suite.

## December 16, 2026 — Frontend workflows and documentation (UI-001–UI-011)

- Established page-based Vue/TypeScript organization, shared UI components, centralized API access, Pinia stores, and router guards.
- Implemented search, flight details, travel conditions, passenger validation, reservations, printable receipts, account flows, and management forms.
- Documented interface previews that do not yet have persistence. Kept proposal planning separate from implemented behavior.
- Recorded successful build and browser checks for desktop/mobile behavior, registration, authentication, forms, ticket printing, errors, and expiry. Real-service verification was subsequently completed on December 20.
