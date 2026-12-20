# Software Requirements Specification — AI-enabled target

**Status legend:** `CURRENT` = evidenced by source or root README, though not necessarily production-hardened; `TARGET` = new requirement; `GAP` = necessary hardening or behavior not evidenced as implemented. Do not read a target as a completed feature.

## Baseline functional requirements

| ID | Status | Requirement / current reality |
|---|---|---|
| B-01 | CURRENT | FastAPI provides registration, phone/password login, profiles, and administrator user/airline management. New airlines begin inactive pending approval. |
| B-02 | CURRENT | Vue supports structured airport/date search and fetches the ASP.NET Core paginated `/api/Flights` results; current frontend gathers pages of up to 100. |
| B-03 | CURRENT | Flight API exposes city/airport catalogs, flight details and flight creation, booking creation and passenger/history retrieval. |
| B-04 | CURRENT | Booking service creates a record/PNR, records passengers and decreases seats; frontend supplies history/printable ticket UI. **No bank gateway or verified payment stage.** |
| B-05 | CURRENT | Roles `1` admin, `2` airline, `3` customer exist; frontend role-aware navigation and FastAPI admin controls exist. This does **not** prove flight API endpoint authorization. |
| B-06 | CURRENT | Persian RTL responsive UI, shared PostgreSQL, Vite same-origin reverse proxy. |
| B-07 | CURRENT | Basic browser/API/integration tests exist and are described in root README and `Front/context/integration.md`. |

## AI and integration target requirements

| ID | Status | Requirement | Acceptance idea |
|---|---|---|---|
| FR-01 | TARGET | Optional Persian natural-language flight query in Vue, with conventional search retained. | UI fallback tests. |
| FR-02 | TARGET | **Local** LLM extracts a validated, versioned intent distinguishing hard constraints, soft preferences and missing information. No hosted model APIs. | Local-only egress + JSON contract tests. |
| FR-03 | TARGET | Ambiguous required date/route or contradictory rigid criteria lead to clarification; never invent them. | Persian ambiguity scenarios. |
| FR-04 | TARGET | Only canonical identifiers, supported fields and validated times/currency reach the flight search query. | Mapping and validation tests. |
| FR-05 | TARGET | Filter by route, date, enough available seats for passenger count, and explicitly mandatory price/airline restrictions **before** ranking. | No forbidden result tests. |
| FR-06 | TARGET | A locally executed learned ranker assigns scores to eligible existing flight IDs using available flight features and user preferences. | Membership, repeatability, score-validity tests. |
| FR-07 | TARGET | Return ranked real flight details; the passenger must explicitly choose and book through the conventional endpoint. | End-to-end AI search → booking test. |
| FR-08 | TARGET | AI extraction/ranking failure never disrupts normal structured search or loosens explicit constraints. | Fault injection. |
| FR-09 | TARGET | Offline evaluation compares intent extraction with rules and ranking with price-only and weighted-score baselines. | Reproducible reports. |
| FR-10 | GAP | Enforce server-side authentication/authorization and resource ownership for privileged flight/booking actions. Current flight controllers do not demonstrate this. | Unauthorized API mutation/access must be rejected. |
| FR-11 | GAP | Booking must atomically revalidate inventory/price and avoid overselling under concurrent submissions; payment is NOT presumed. | Concurrent checkout test, exact seat counts. |
| FR-12 | TARGET | AI candidate retrieval must cover the intended eligible set, not just a single paginated or pre-ranked page. | More-than-100-candidate test. |

## Nonfunctional requirements

| ID | Requirement |
|---|---|
| NFR-01 | AI inference must operate only on local/team-controlled infrastructure; internal loopback/private-network APIs are allowed. |
| NFR-02 | Validate all model output; do not let LLM text execute SQL, update inventory or initiate reservations. |
| NFR-03 | Separate identity authorization from flight-domain orchestration; preserve existing FastAPI and ASP.NET Core ownership. |
| NFR-04 | Keep frontend and flight/identity integration backwards compatible until new AI paths are adopted. |
| NFR-05 | Preserve IRR amounts in core APIs and explicitly handle toman expressions; use canonical Gregorian API dates and verified Tehran/UTC conversion. |
| NFR-06 | Bound inference duration/input size/concurrency and expose safe failure/clarification responses. AI latency target is TBD after benchmarks. |
| NFR-07 | Protect accounts, prompts and credentials; use HTTPS in deployment and minimize sensitive logs. |
| NFR-08 | Responsive Persian RTL UI, accessibility and conventional-search availability independent of AI. |
| NFR-09 | Record model, feature and JSON schema versions for reproducible ranking results. |
| NFR-10 | Legacy `<2 s` conventional-search performance goal requires an explicitly documented workload; it is **not** an established end-to-end LLM target. |

## User scenarios

**Conventional:** user searches via current airport/date fields, chooses an actual flight, enters passengers and submits a booking; persisted PNR/history can be viewed. Do not claim a bank transaction took place.

**AI-assisted:** user writes a Persian request; the local model returns candidate constraints/preferences; server validates and resolves them; flight service retrieves real inventory and filters mandatory criteria; ranker orders candidates; user books explicitly using the existing flow.

**Uncertain request:** server requests a required missing or conflicting field, without guessing.

**Unavailable AI:** user can continue with conventional forms without fabricated results.

**Concurrent availability:** proposed hardened booking path atomically ensures requested seats remain available; current code has only a non-atomic precheck/decrement to be reviewed.
