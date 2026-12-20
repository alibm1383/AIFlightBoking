# AI specification — local Persian understanding and learned flight ranking

**Status:** proposed AI functionality, **not implemented in the repository**. Dataset selection/training preprocessing are deferred.

## Local Persian intent extractor

Input: Persian travel text, explicit timezone/reference date and only necessary public context. Output: validated canonical JSON separating hard criteria from optional priorities; unknown/ambiguous fields remain unresolved. No hosted LLM API; an Ollama-like **local** inference endpoint is an allowed internal implementation choice, not a committed runtime.

Canonical inventory identifiers must be resolved from actual airport/city catalogs. Preserve IRR in search contracts; convert Persian **toman** expressions explicitly when intended. UI uses Persian calendar, while API uses Gregorian dates; relative weekdays must be resolved using the specified reference instant and `Asia/Tehran`. User preference for inexpensive or early flights must not become a mandatory limit unless expressed rigidly.

## Local learned ranker

Approach: provisional **LightGBM Ranker / LambdaRank**, grouped by search request; training dataset is not fixed. Use available attributes: route/airline IDs, departure/arrival time, price, capacity/available seats and derived duration. **Stops, cabin class and amenities are not available in the existing `FlightDto`**, so cannot be assumed in the first version without real model/API changes. Candidate IDs remain authoritative, score output must be finite and exhaustive for each supplied candidate, and ties must sort deterministically.

### Eligibility before ranking

1. Resolve mandatory route and travel date to actual IDs/time boundaries.
2. Apply hard price/airline criteria only when explicitly required and supported.
3. Enforce `availableSeats >= passengerCount` in the AI path; **current `FlightRepository.SearchAsync` does not do this**.
4. Retrieve all eligible candidates or document an explicit candidate cap; current `GET /api/Flights` is paginated up to 100 per request and sorts before returning.
5. If none remain, show no valid flights. Never relax constraints behind the user's back.

Ranker is advisory: prices and seats are rechecked in booking; ranker never books a flight or invents records.

## Offline evaluation (future)

- **Persian extraction:** field-level Precision/Recall/F1 and request-level Exact Match versus a rule-based baseline; cover Persian digits, route aliases, relative dates, mandatory vs optional budgets and ambiguities.
- **Ranking:** grouped held-out requests; Top-1 Accuracy, Hit Rate@K and NDCG@5 against price-only sorting and weighted score baseline. No performance numbers asserted.
- **Integration:** zero hard-filter violations, no unknown IDs, no invented dates, fallback success, measured p50/p95 latencies, reproducibility logs.
- **Data:** AirDialogue may be evaluated but no source/70–15–15 split/label treatment is currently binding. Selection-as-positive and unselected-as-negative can introduce bias; validate the eventual dataset before training.

## Safety and fallback

Generated text never triggers SQL/payment/booking side effects. Keep model service private and restrict egress, timeouts, JSON parsing, schema values and input lengths. Invalid extraction requires clarification or conventional search; ranker failure uses documented deterministic sorting over the **already-filtered** candidates. Prompt/response logs should avoid storing personal text without need.
