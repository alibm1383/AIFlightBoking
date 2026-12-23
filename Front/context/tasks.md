# Implementation and verification tasks

## Frontend workflows

- [x] **UI-001:** Document page routes, API boundaries, and interface-only features.
- [x] **UI-002:** Organize pages, private components, shared UI, services, and domain types.
- [x] **UI-003:** Provide reusable form, dialog, calendar, navigation, and feedback components.
- [x] **UI-004:** Route account and flight API traffic through the frontend origin.
- [x] **UI-005:** Connect search, results, details, and price sorting.
- [x] **UI-006:** Connect registration, login, profiles, roles, and session handling.
- [x] **UI-007:** Connect passenger entry, booking creation, and receipts.
- [x] **UI-008:** Connect reservation history, profile updates, password changes, and avatars.
- [x] **UI-009:** Connect city, airport, flight, and flight-passenger forms/pages.
- [x] **UI-010:** Clearly label unconnected settings, permanent travelers, and account deletion.
- [x] **UI-011:** Verify browser workflows, responsive layouts, ticket printing, and the production build.
- [x] **UI-012:** Verify connected workflows with actual backend implementations and isolated PostgreSQL. Production startup, migrations, and SMS delivery are outside this check.

## Integration and documentation

- [x] **API-001:** Adapt flight pagination, remove the nonexistent public airline catalog request, proxy images, and verify real persistence. Recorded on December 20, 2026: 4 real-service scenarios, 34 identity tests, and 8 browser regression tests passed; the frontend build passed.
- [x] **DOC-001:** Provide an English project setup guide and frontend guide, align application naming and assets, include actual-code screenshots, and verify links, assets, build, and browser regressions.

- [x] **API-002:** Align reservation history and creation requests with the authenticated flight API.

Proposal planning is preserved in [proposal-tasks.md](proposal-tasks.md). Proposed work is not implicitly part of the implemented application.

Documentation verification: relative links/images resolve, renamed application assets load on the manual preview, the production build passes, and all 8 browser regression tests pass. The full formatting check still reports the pre-existing formatting issue in `TravelTerms.vue`; that unrelated component was preserved.
