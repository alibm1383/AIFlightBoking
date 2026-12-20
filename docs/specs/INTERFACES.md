# API and data contracts (proposed; not implemented)

**Status:** Illustrative **version 1 draft** for team discussion. Actual application routes/DTOs must be reconciled before coding. The initial proposed examples in the supplemental text were blank, so the shapes here are newly proposed, **not** copied from AirDialogue.

## Public application API (proposal)

`POST /api/v1/ai/flight-search` accepts a JSON request with `queryText` (Persian, bounded length), optional `timezone` (e.g. `Asia/Tehran`), and optional structured overrides. Returns a typed search result; may return `clarification_required`. Conventional search routes remain unchanged.

```json
{
  "queryText": "جمعه از تهران به کیش، زیر چهار میلیون تومان، ترجیحاً صبح؛ قیمت مهم‌تر است",
  "timezone": "Asia/Tehran"
}
```

Example successful response shape (fictional IDs/prices; no real availability implied):

```json
{
  "status": "ok",
  "schemaVersion": "1.0-draft",
  "filtersApplied": {"sourceId": 1, "destinationId": 2, "date": "2027-01-08", "maxPrice": 4000000},
  "rankedFlights": [{"flightId": 123, "rank": 1, "score": 0.81}],
  "modelVersion": "unassigned"
}
```

The sample date is arbitrary, not a resolution of the Persian word “Friday.” Resolve relative dates using an explicit request time and timezone. `price` needs a confirmed unit (IRR/toman) before activation.

## Internal normalized intent contract (proposal)

```json
{
  "schemaVersion": "1.0-draft",
  "hardConstraints": {
    "sourceId": null,
    "destinationId": null,
    "departureDate": null,
    "passengerCount": 1,
    "maxPrice": null,
    "currency": null
  },
  "preferences": {
    "departurePeriod": "morning",
    "priorityOrder": ["price", "departureTime"],
    "preferredAirlineId": null
  },
  "unresolved": ["departureDate"],
  "sourceLanguage": "fa"
}
```

Null means unknown, **not** a wildcard granted by inference. Exact enums, missing-field behavior and allowed prioritization syntax require agreement. IDs should be resolved by trusted application mappings, not blindly accepted from the LLM. Monetary values must have explicit currency/scale; no automatic conversion without configured policy.

## Internal ranker adapter (proposal)

```json
{
  "schemaVersion": "1.0-draft",
  "requestId": "example-request",
  "preferences": {"priorityOrder": ["price", "departureTime"]},
  "candidates": [
    {"flightId": 123, "price": 3500000, "departureTime": "2027-01-08T08:30:00+03:30", "arrivalTime": "2027-01-08T10:00:00+03:30", "availableSeats": 3, "airlineId": 4}
  ]
}
```

Response:

```json
{"schemaVersion": "1.0-draft", "modelVersion": "unassigned", "scores": [{"flightId": 123, "score": 0.81}]}
```

The scorer must return each candidate ID once, a finite numeric score, and **no extra IDs**. Validate that candidate fields are trustworthy, ordered consistently with the model's training feature schema and normalized to agreed currency/time conventions. Ranker output does not replace original flight records.

## Error contract (proposal)

- `clarification_required`: required route/date or conflicting constraints; include field names, not guessed values.
- `validation_error`: malformed request or extracted values.
- `ai_unavailable`: local inference unreachable/timed out; offer conventional search.
- `no_matching_flights`: valid request with no candidates under hard constraints.

An illustrative response:

```json
{"status": "clarification_required", "missingFields": ["departureDate"], "message": "تاریخ سفر را مشخص کنید."}
```

Never return stack traces, raw prompt contents or secrets. Include request correlation IDs in operational metadata, not necessarily public response bodies.

## Mapping to checked application DTOs

Current `SearchFlightDto`: `SourceId`, `DestinationId`, `AirlineId`, `DepartureDate`, `FromTime`, `ToTime`, `MinPrice`, `MaxPrice`, `SortBy`, `PageNumber`, `PageSize`. Current `FlightDto`: `Id`, `AirlineId`, `SourceId`, `DestinationId`, `FlightNumber`, `DepartureTime`, `ArrivalTime`, `Capacity`, `AvailableSeats`, `Price`, `Description`. The proposed intent `sourceId/destinationId` should map to real city/airport IDs via a deterministic resolution layer. Do **not** assume stops, amenities, explicit currency, class or passenger-count filtering currently exist in these DTOs.
