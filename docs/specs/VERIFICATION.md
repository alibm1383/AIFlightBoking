# Verification, acceptance and open decisions

**Status:** Testing strategy proposal; no tests claimed executed.

## Acceptance coverage

| Area | Scenarios | Requirements |
|---|---|---|
| Conventional booking | Valid search; seat selection; simulated payment; e-ticket; history; role checks | FR-01–04, FR-10, FR-13 |
| Persian extraction | Route/date/budget; preference vs hard cap; missing info; contradictory requests; Persian numerals; malformed JSON | FR-05–07, NFR-03 |
| Hard filtering | Wrong route/date, sold-out flight, above mandatory cap, no matches | FR-08, NFR-03 |
| Ranking | Candidate IDs preserved; score finite; ties deterministic; ranking reproducible; weighted/price baseline | FR-09, FR-11, NFR-09 |
| Integration | Correct mapping from extracted location to authoritative IDs; candidate count/price parity; recheck on booking | FR-06, FR-08–10 |
| Isolation/privacy | Block external model egress; redacted logs; model cannot call business commands | NFR-01–03 |
| Resilience | LLM/ranker unavailable or timeout; malformed output; conventional search still functional | FR-12, NFR-04, NFR-10 |
| UX/performance | Mobile layout; standard-search <2s in documented test environment; AI latency measured separately | NFR-04, NFR-07–08 |

## Offline AI evaluation

- Create a **fixed** labeled Persian intent evaluation set; document field-level metrics, exact-match rules, source and anonymization.
- For ranking, split at search-request/group level and keep validation/test isolated from training and tuning. Record Top-1, Hit Rate@K (state K) and NDCG@5. Document positives, negatives, missing choices and class balance.
- Evaluate price-only sorting and a reproducible weighted-scoring baseline on the **same candidates and held-out groups**.
- Report model/runtime version, feature schema version, number of requests/candidates, invalid-input rate, latency p50/p95, and constraint violations (expected zero).
- No numerical targets or model superiority claims are asserted before actual measurements.

## Documentation-to-code handoff checklist

1. Approve precise public route names and a machine-checkable JSON Schema/OpenAPI contract.
2. Reconcile intent fields with `SearchFlightDto`, booking rules, calendar, location and currency semantics.
3. Select local LLM runtime and enforce private-only inference networking; prove no external model API calls.
4. Implement extraction adapter, error/fallback path and strict validation.
5. Decide candidate retrieval limits and pre-ranking hard filters; protect against search pagination hiding the best candidate.
6. Choose dataset/labels and feature set later; train/version ranker; integrate scoring as a restricted adapter.
7. Run security, integration, regression and benchmark suites; publish evidence without sensitive prompts.

## Open decisions (not implied requirements)

- Exact local LLM and hardware/runtime; whether the ranker runs in-process or an internal process.
- Dataset and preprocessing; feature availability for stops/class/amenities; source of valid ranking labels.
- Meaning of ambiguous Persian dates, timezone, currency and price units.
- Candidate cap, pagination and deterministic fallback sort.
- Service level targets for AI extraction and ranking on actual deployment hardware.
- Whether optional chat continuation and human-readable explanations are included in a later scope.
