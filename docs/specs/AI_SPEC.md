# AI specification — local Persian intent + personalized flight ranking

**Status:** Target behavior. Dataset preparation/training-source decisions deferred at team request. No externally hosted inference API.

## Component A: Natural-language understanding

**Input:** user-supplied Persian travel request plus explicit locale/timezone context, within a bounded input length. **Output:** structured, validated JSON separating **hard constraints**, **soft preferences** and **unresolved ambiguities**.

Extract applicable route, date, traveler count, budget maximum if explicitly mandatory, preferred time window, airline and other supported fields. Explicit user priorities should affect preferences rather than being mistaken for strict filters. If data is absent or ambiguous, mark it unknown and request clarification where required; never fabricate dates, budgets or airports.

- Use a locally hosted language model (runtime/model chosen later), without cloud inference.
- Deterministic parsing + schema validation follows generation; a successful model HTTP response is not proof of correct extracted data.
- Local runtime API is an internal integration mechanism, not a third-party provider.
- Maintain a Persian evaluation set with reference intents. Compare with a rule-based extractor via per-field Precision/Recall/F1 and request-level Exact Match; document the handling of optional/unmentioned fields.

## Component B: Learned flight ranking

**Input:** a validated intent and an already-filtered set of real flight candidates. **Output:** one finite score per eligible candidate, preserving flight IDs. **Approach:** LightGBM Ranker with LambdaRank as the provisional algorithm. Ranking is done by request/group, never by global flight score independent of intent.

Feature engineering may include normalized price/budget ratio, departure-time preference distance, trip duration, stops and user-stated criterion priorities **only when underlying data exists**. For the existing flight DTO, route/date, departure/arrival, price, airline and available seats are supported inputs; stops and amenities are not guaranteed and need schema extension. Store feature schema + model version with artifact.

**Hard constraints are mandatory:** route, date, seat availability and any explicitly rigid ceilings/requirements are applied before scoring. A soft preference such as “cheaper is better” is not treated as an absolute budget ceiling. Revalidate flight metadata before booking.

## Provisional training plan (not a dataset commitment)

- Explore suitable ranking data (AirDialogue was an initial candidate). Dataset availability, usable labels and mapping to actual flight inventory remain open.
- If using recorded selected flight as positive and other displayed flights as negative, acknowledge implicit-feedback/position biases; “not selected” does not always mean irrelevant.
- Split by **request/group** to prevent candidates from the same search appearing in both train and test. A 70/15/15 train/validation/test plan was proposed; confirm after dataset inspection.
- Evaluate on held-out requests using Top-1 Accuracy, Hit Rate@K and NDCG@5 (with documented K values and relevance interpretation).
- Compare price-only sorting and a manually weighted score. Report dataset scope, coverage, model/version and error cases.
- Do not commit to model performance claims or label semantics until an actual dataset has been examined.

## Failure policy and invariants

1. LLM-generated output cannot become a SQL query or a direct booking instruction.
2. The ranker cannot add, mutate or select flights outside the authorized filtered candidate list.
3. Invalid extraction means clarification or conventional search; invalid ranking means deterministic fallback with clearly recorded cause.
4. If zero flights satisfy hard constraints, show zero valid results instead of relaxing filters automatically.
5. A ranked result is a suggestion, not a reservation, price guarantee or automated payment.

## Evaluation matrix

| Capability | Measures | Comparisons |
|---|---|---|
| Persian extraction | per-field Precision/Recall/F1; full-request Exact Match; invalid/ambiguous response rate | rule-based extractor |
| Ranking | Top-1 Accuracy; Hit Rate@K; NDCG@5; candidate-membership validity | lowest-price-first; weighted feature scoring |
| Full search | hard-filter violation count; success/fallback rate; latency p50/p95; no-results handling | conventional structured search |

## Decisions still pending

Exact LLM/runtime, canonical field enumerations and city IDs, currency and relative-date normalization policy, ranking candidate cap, training source/labels, calibration/weights and deployment-specific latency targets. Treat them as explicit open decisions rather than hidden assumptions.
