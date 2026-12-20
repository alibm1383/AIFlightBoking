# Verification and implementation handoff

**Status:** The existing project has recorded tests; new AI contracts and security/transaction targets have **not** been verified as implemented.

## What the repository currently tests

The root README records, as of 2026-12-20, **4 real-service browser scenarios, 34 identity tests and 8 browser regression tests**, plus a successful frontend build. These are reported historical runs, **not** tests executed as part of this document revision. `Front/context/integration.md` documents the setup and limits: disposable real PostgreSQL, FastAPI + ASP.NET Core test host through Vite, test-only C# bootstrap and disabled SMS. That suite does **not** validate production startup, migration chain, actual SMS delivery, payment gateway or new AI functionality.

## Current implementation gaps requiring separate code work

| Area | Verified source observation | Target verification |
|---|---|---|
| Flight/booking security | Existing ASP.NET `FlightsController` and `BookingsController` lack `[Authorize]`; `Program.cs` has `UseAuthorization` but not configured authentication. | Add/test identity validation, ownership and role checks. |
| Availability filter | `FlightRepository.SearchAsync` filters route/date/price/airline, not available seat count. | AI search excludes flights without enough seats for requested travelers. |
| Pagination | Server returns `PageSize <= 100`; frontend combines pages for conventional search. | Rank across the intended eligible candidate set and document any cap. |
| Booking concurrency | `BookingService` checks then decrements seats, has `TODO unit of work`. | Stress-test concurrent reservations to rule out overselling; atomically revalidate current pricing/availability. |
| Payment | Booking is created without a bank payment stage. | Don't claim payments are processed; keep any future payment flow a separate requirement. |
| AI | No deployed AI endpoints/runtimes/ranker. | Introduce and test AI only after contract approval. |
| Date/time and amounts | UI uses Persian calendar, API Gregorian dates, IRR prices; server search constructs UTC date bounds. | Explicit regression tests for Tehran-local midnight/DST history and toman-to-IRR interpretations. |

## Target AI acceptance tests

1. Persian route/date/budget extraction and clarification for ambiguity, contradictory constraints, non-Persian numerals and malformed outputs.
2. Strict hard filters for route, date, price ceiling when mandatory, and `availableSeats >= passengerCount`, with no unrecognized IDs returned.
3. Multiple pages of flights do not cause the top candidate to be hidden before scoring; stable tie order and score validation.
4. Deliberate local LLM/ranker timeouts do not affect conventional flight search or trigger booking.
5. Egress tests show **no external model API** calls; secrets and raw prompts are excluded from unnecessary logs.
6. Offline extraction baseline and ranking metrics: Precision, Recall, F1, Exact Match; Top-1 Accuracy, Hit Rate@K, NDCG@5 against price-only and weighted-score baselines. No performance numbers are asserted yet.
7. End-to-end regression across Vue proxy, existing identity auth and flight search/booking without bypassing server-side checks.

## Handoff sequence

1. Resolve flight-service authorization/ownership and seat-inventory concurrency hardening; confirm production startup/migration paths as distinct tests.
2. Approve AI endpoint and normalized intent contract, including explicit IRR/timezone/calendar handling and canonical airport ID mapping.
3. Implement a private local LLM adapter with schema validation and clarification/fallback behavior.
4. Implement complete eligible-candidate retrieval/availability filtering before introducing ranking.
5. Choose ranking data/features later, develop offline tests and register model/schema versions, integrate the scorer.
6. Run browser, unit, integration, security and performance suites; distinguish recorded historical test results from new ones.

## Open decisions

Exact LLM/runtime, ranking execution mode, search candidate cap, acceptable AI latency, training source/labels, support for future features (stops/class/amenities), conversational refinement and explanation UX. None should be silently treated as already deployed.
