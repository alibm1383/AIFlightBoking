# Software Requirements Specification — AI-enabled Flight Booking

**Status:** Proposed extension/revision of the legacy SRS. `FR` = functional, `NFR` = nonfunctional. Acceptance checks are proposed testable interpretations; implementation is not implied.

## Users and dependencies

Passenger, airline, admin, and the simulated payment mechanism remain as in the booking application. New internal components are the local Persian-language extractor and the flight ranker. Flight records and booking state originate from the application database, never from a generated answer.

## Functional requirements

| ID | Requirement | Acceptance evidence |
|---|---|---|
| FR-01 | Account registration/login and role-based permissions for passenger, airline and admin. | Role-sensitive route tests; unauthorized mutation denied. |
| FR-02 | Airline staff can manage only authorized flight inventory, capacity and pricing. | Ownership/role tests. |
| FR-03 | Passengers can search and filter actual flights using structured fields. | Query/response tests for route/date and available filters. |
| FR-04 | Passengers can select, reserve and complete a simulated payment, receive electronic ticket details and view history. | Booking lifecycle and seat-count integration tests. |
| FR-05 | The UI offers an optional Persian natural-language search input. | End-to-end valid Persian request scenario. |
| FR-06 | The locally deployed LLM converts the request into a defined, versioned intent JSON contract; the backend validates types, allowed values and completeness. | Valid and malformed extraction contract tests. |
| FR-07 | The system distinguishes mandatory constraints from preferences; ambiguous or missing required constraints must prompt clarification or explicit user input, not guessed bookings. | Ambiguity tests and constraint priority tests. |
| FR-08 | Route/date, mandatory price caps, positive seat availability and other explicitly mandatory criteria filter candidates **before** ranking. | Assert excluded flights cannot return, regardless of model score. |
| FR-09 | A trained model scores and sorts the eligible candidate flights using preference-aware features; output references existing flight IDs only. | Ranking and candidate-ID membership tests. |
| FR-10 | The system displays candidate details and ordering, permits passenger selection, and rechecks price/capacity before reservation. | Integration tests and inventory-change race case. |
| FR-11 | Evaluation records extraction Precision/Recall/F1/Exact Match and ranking Top-1/Hit Rate@K/NDCG@5 and compares against baselines. | Reproducible evaluation report. |
| FR-12 | If local inference fails or times out, conventional search remains usable; failures do not bypass constraints. | Fault-injection tests. |
| FR-13 | Airline/admin operations remain independent of model generation and ranking output. | Authorization and workflow regression suite. |

## Nonfunctional requirements

| ID | Requirement | Verification |
|---|---|---|
| NFR-01 | No network calls to externally hosted LLM or ranking inference services. The system may expose internal APIs on loopback/private Docker network. | Configuration and network-egress review. |
| NFR-02 | User data and booking/payment secrets are not included in LLM prompts unless strictly needed; prompt/output logs are redacted. | Log inspection and privacy tests. |
| NFR-03 | Model output must be validated as untrusted input and must not execute instructions, SQL, payment or booking operations. | Injection/malformed JSON tests. |
| NFR-04 | AI component has bounded execution time, request size, concurrency and failure behavior. Specific SLA values require benchmarking on target hardware. | Load/failure testing with recorded p50/p95. |
| NFR-05 | Preserve role-based access, HTTPS where deployed, secure secret management and standard application authorization. | Security regression tests. |
| NFR-06 | Interfaces between booking modules and AI modules are independently testable and versioned. | Contract testing. |
| NFR-07 | Responsive Vue experience on mobile/tablet/desktop, including no-AI fallback. | Browser/device checks. |
| NFR-08 | Conventional flight search retains the original target of <2 seconds under a documented workload; AI search is benchmarked and reported independently pending an agreed target. | Performance test report. |
| NFR-09 | Reproducible model artifact/version, feature/schema version and evaluation reports are retained. | Artifact metadata and test manifests. |
| NFR-10 | The application remains usable for core search/booking without a running model. | Service-unavailability tests. |

## Primary scenarios

### Persian search (success)
1. Passenger submits a Persian flight query.
2. Backend calls local extraction adapter and validates schema.
3. Explicit hard constraints are resolved and candidate flights are retrieved from the authoritative store.
4. Backend excludes violations and sends eligible flight features plus preference vector to the ranker.
5. Result is sorted by rank score and returned with original IDs/values; passenger chooses and books through ordinary checkout.

### Ambiguous request
The intent adapter flags unresolved date/city/budget semantics; the UI requests the missing value before executing a query that depends on it. Relative dates must be anchored to a known timezone/current date and checked, not silently invented.

### Local model failure
The backend produces a structured error or fallback to conventional filters; it does not invent an intent, silently relax mandatory constraints or confirm a booking.

### Inventory changes
Revalidate flight identity, availability and current price within the transaction/booking path; ranking does not reserve seats.

## Traceability

Vision: Persian search → FR-05–07; personalized ordering → FR-08–11; local inference → NFR-01–04; modular architecture → NFR-06; continued booking → FR-01–04, FR-10, FR-13.
